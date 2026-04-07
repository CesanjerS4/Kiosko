import * as SQLite from 'expo-sqlite';

export const getDashboardStats = async () => {
  const db = SQLite.openDatabaseSync('kiosko.db');

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const incomesResult = db.getAllSync<{ total: number }>(`
    SELECT SUM(amount) as total FROM transactions
    WHERE type = 'income' AND date >= ?
  `, [startOfMonth]);

  const expensesResult = db.getAllSync<{ total: number }>(`
    SELECT SUM(amount) as total FROM transactions
    WHERE type = 'expense' AND date >= ?
  `, [startOfMonth]);

  // LEFT JOIN: ventas sin article_id también se cuentan en totalVentas
  // El profit solo se puede calcular cuando hay artículo asociado
  const salesProfitResult = db.getAllSync<{ profit: number; totalVentas: number }>(`
    SELECT
      SUM(t.amount) as totalVentas,
      SUM(CASE WHEN a.id IS NOT NULL THEN t.amount - a.cost ELSE 0 END) as profit
    FROM transactions t
    LEFT JOIN articles a ON t.article_id = a.id
    WHERE t.type = 'sale' AND t.date >= ?
  `, [startOfMonth]);

  // Pagos recibidos de clientes (abonos) = dinero real que entró a caja
  const paymentsResult = db.getAllSync<{ total: number }>(`
    SELECT SUM(amount) as total FROM transactions
    WHERE type = 'payment' AND date >= ?
  `, [startOfMonth]);

  const totalIncomes = incomesResult[0]?.total || 0;
  const totalExpenses = expensesResult[0]?.total || 0;
  const totalSales = salesProfitResult[0]?.totalVentas || 0;
  const totalProfit = salesProfitResult[0]?.profit || 0;
  const totalPayments = paymentsResult[0]?.total || 0;

  return {
    incomes: totalIncomes,
    expenses: totalExpenses,
    sales: totalSales,
    profit: totalProfit,
    // balanceMes = ingresos directos + cobros recibidos - gastos
    // Las ventas a crédito NO se incluyen porque el dinero aún no entró a caja
    balanceMes: totalIncomes + totalPayments - totalExpenses,
  };
};

export const addTransaction = async (
  type: 'income' | 'expense',
  amount: number,
  description: string
) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();
  return await db.runAsync(
    'INSERT INTO transactions (type, amount, description, date) VALUES (?, ?, ?, ?)',
    [type, amount, description, nowISO]
  );
};

// ─── Articles ────────────────────────────────────────────────────────────────

export interface Article {
  id: number;
  name: string;
  cost: number;
  price: number;
}

export const getArticles = async (): Promise<Article[]> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return db.getAllSync<Article>('SELECT * FROM articles ORDER BY name ASC');
};

export const addArticle = async (name: string, cost: number, price: number) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return await db.runAsync(
    'INSERT INTO articles (name, cost, price) VALUES (?, ?, ?)',
    [name, cost, price]
  );
};

// ─── Clients ─────────────────────────────────────────────────────────────────

export interface Client {
  id: number;
  name: string;
  balance: number;
}

export const getClients = async (): Promise<Client[]> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return db.getAllSync<Client>('SELECT * FROM clients ORDER BY name ASC');
};

export const addClient = async (name: string) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return await db.runAsync('INSERT INTO clients (name) VALUES (?)', [name]);
};

/**
 * Actualiza el nombre de un cliente.
 * Regla: solo permitido si balance == 0.
 */
export const updateClientName = async (
  id: number,
  newName: string
): Promise<{ success: boolean; message: string }> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  const rows = db.getAllSync<{ balance: number }>(
    'SELECT balance FROM clients WHERE id = ?',
    [id]
  );
  if (!rows.length) return { success: false, message: 'Cliente no encontrado.' };
  if (rows[0].balance > 0)
    return { success: false, message: 'No se puede modificar un cliente con deuda pendiente.' };
  await db.runAsync('UPDATE clients SET name = ? WHERE id = ?', [newName.trim(), id]);
  return { success: true, message: 'Cliente actualizado correctamente.' };
};

/**
 * Elimina un cliente junto con todas sus transacciones.
 * Regla: solo permitido si balance == 0.
 */
export const deleteClientSafe = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  const rows = db.getAllSync<{ balance: number }>(
    'SELECT balance FROM clients WHERE id = ?',
    [id]
  );
  if (!rows.length) return { success: false, message: 'Cliente no encontrado.' };
  if (rows[0].balance > 0)
    return { success: false, message: 'No se puede eliminar un cliente con deuda pendiente.' };
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions WHERE client_id = ?', [id]);
    await db.runAsync('DELETE FROM clients WHERE id = ?', [id]);
  });
  return { success: true, message: 'Cliente eliminado correctamente.' };
};

// ─── Sales ───────────────────────────────────────────────────────────────────

export const addSale = async (
  articleId: number,
  clientId: number,
  priceStr: string
) => {
  const price = Number(priceStr);
  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO transactions (type, amount, article_id, client_id, date, description) VALUES (?, ?, ?, ?, ?, ?)',
      ['sale', price, articleId, clientId, nowISO, 'Venta de artículo']
    );
    await db.runAsync(
      'UPDATE clients SET balance = balance + ? WHERE id = ?',
      [price, clientId]
    );
  });
};

export interface CartItem {
  article: Article;
  quantity: number;
}

export const addBatchSale = async (clientId: number, cart: CartItem[]) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();

  let totalAmount = 0;

  await db.withTransactionAsync(async () => {
    for (const item of cart) {
      totalAmount += item.article.price * item.quantity;
      for (let i = 0; i < item.quantity; i++) {
        await db.runAsync(
          'INSERT INTO transactions (type, amount, article_id, client_id, date, description) VALUES (?, ?, ?, ?, ?, ?)',
          ['sale', item.article.price, item.article.id, clientId, nowISO, `Venta: ${item.article.name}`]
        );
      }
    }
    await db.runAsync(
      'UPDATE clients SET balance = balance + ? WHERE id = ?',
      [totalAmount, clientId]
    );
  });
};

// ─── Payments ────────────────────────────────────────────────────────────────

/**
 * Registra un abono de un cliente.
 * Usa MAX(0, balance - monto) para evitar saldo negativo.
 */
export const addPayment = async (clientId: number, amountStr: string) => {
  const amount = Number(amountStr);
  if (isNaN(amount) || amount <= 0) throw new Error('Monto de pago inválido');

  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO transactions (type, amount, client_id, date, description) VALUES (?, ?, ?, ?, ?)',
      ['payment', amount, clientId, nowISO, 'Abono a cuenta corriente']
    );
    await db.runAsync(
      'UPDATE clients SET balance = MAX(0, balance - ?) WHERE id = ?',
      [amount, clientId]
    );
  });
};

// ─── Transactions ─────────────────────────────────────────────────────────────

export interface Transaction {
  id: number;
  type: string;
  amount: number;
  description: string;
  date: string;
}

export const getTransactions = async (): Promise<Transaction[]> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return db.getAllSync<Transaction>(
    'SELECT * FROM transactions ORDER BY date DESC LIMIT 100'
  );
};

// ─── Admin ───────────────────────────────────────────────────────────────────

export const deleteArticle = async (id: number) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions WHERE article_id = ?', [id]);
    await db.runAsync('DELETE FROM articles WHERE id = ?', [id]);
  });
};

export const deleteClient = async (id: number) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions WHERE client_id = ?', [id]);
    await db.runAsync('DELETE FROM clients WHERE id = ?', [id]);
  });
};

export const clearClientAccount = async (id: number) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions WHERE client_id = ?', [id]);
    await db.runAsync('UPDATE clients SET balance = 0 WHERE id = ?', [id]);
  });
};

/**
 * Cierre de mes: elimina TODAS las transacciones (income, expense, sale, payment)
 * y reinicia el saldo de todos los clientes a 0.
 * Se ejecuta con execSync para garantizar que no quede ningún registro.
 */
export const clearAllTransactions = async () => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  db.execSync('DELETE FROM transactions;');
  db.execSync('UPDATE clients SET balance = 0;');
};
