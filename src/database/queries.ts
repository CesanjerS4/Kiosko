import * as SQLite from 'expo-sqlite';

export const getDashboardStats = async () => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  
  // Obtener el inicio y fin del mes actual en formato ISO (YYYY-MM-DD)
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  
  // 1. Total Ingresos Ordinarios del mes
  const incomesResult = db.getAllSync<{total: number}>(`
    SELECT SUM(amount) as total FROM transactions 
    WHERE type = 'income' AND date >= ?
  `, [startOfMonth]);
  
  // 2. Total Gastos Ordinarios del mes
  const expensesResult = db.getAllSync<{total: number}>(`
    SELECT SUM(amount) as total FROM transactions 
    WHERE type = 'expense' AND date >= ?
  `, [startOfMonth]);

  // 3. Ventas (Ganancia: Precio - Costo) del mes
  const salesProfitResult = db.getAllSync<{profit: number, totalVentas: number}>(`
    SELECT 
      SUM(t.amount) as totalVentas,
      SUM(t.amount - a.cost) as profit
    FROM transactions t
    JOIN articles a ON t.article_id = a.id
    WHERE t.type = 'sale' AND t.date >= ?
  `, [startOfMonth]);

  const totalIncomes = incomesResult[0]?.total || 0;
  const totalExpenses = expensesResult[0]?.total || 0;
  const totalSales = salesProfitResult[0]?.totalVentas || 0;
  const totalProfit = salesProfitResult[0]?.profit || 0;

  return {
    incomes: totalIncomes,
    expenses: totalExpenses,
    sales: totalSales,
    profit: totalProfit,
    balanceMes: totalIncomes + totalSales - totalExpenses
  };
};

export const addTransaction = async (type: 'income'|'expense', amount: number, description: string) => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();
  return await db.runAsync(
    'INSERT INTO transactions (type, amount, description, date) VALUES (?, ?, ?, ?)',
    [type, amount, description, nowISO]
  );
};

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

export const addSale = async (articleId: number, clientId: number, priceStr: string) => {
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
      
      // Para respetar la fórmula de ganancias del Dashboard sin migraciones de DB previas, insertamos N unidades individuales
      for (let i = 0; i < item.quantity; i++) {
        await db.runAsync(
          'INSERT INTO transactions (type, amount, article_id, client_id, date, description) VALUES (?, ?, ?, ?, ?, ?)',
          ['sale', item.article.price, item.article.id, clientId, nowISO, `Venta de artículo: ${item.article.name}`]
        );
      }
    }
    
    // Sumamos la deuda total masiva a la cuenta corriente del cliente
    await db.runAsync(
      'UPDATE clients SET balance = balance + ? WHERE id = ?',
      [totalAmount, clientId]
    );
  });
};


export const addPayment = async (clientId: number, amountStr: string) => {
  const amount = Number(amountStr);
  const db = SQLite.openDatabaseSync('kiosko.db');
  const nowISO = new Date().toISOString();
  
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO transactions (type, amount, client_id, date, description) VALUES (?, ?, ?, ?, ?)',
      ['payment', amount, clientId, nowISO, 'Abono a cuenta corriente']
    );
    await db.runAsync(
      'UPDATE clients SET balance = balance - ? WHERE id = ?',
      [amount, clientId]
    );
  });
};

export interface Transaction {
  id: number;
  type: string;
  amount: number;
  description: string;
  date: string;
}

export const getTransactions = async (): Promise<Transaction[]> => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  return db.getAllSync<Transaction>('SELECT * FROM transactions ORDER BY date DESC LIMIT 100');
};

// Panel Admin Functions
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

export const clearAllTransactions = async () => {
  const db = SQLite.openDatabaseSync('kiosko.db');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions');
    await db.runAsync('UPDATE clients SET balance = 0');
  });
};

