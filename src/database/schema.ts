import * as SQLite from 'expo-sqlite';

export const initDB = async () => {
  const db = SQLite.openDatabaseSync('kiosko.db');

  // Inicializar tablas
  try {
    // 1. Artículos (Inventario)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        cost REAL NOT NULL,
        price REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Clientes (Para ventas a crédito)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        balance REAL DEFAULT 0.0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Transacciones (Libro Diario)
    // Types: 'income', 'expense', 'sale', 'payment'
    db.execSync(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        client_id INTEGER,
        article_id INTEGER,
        date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(client_id) REFERENCES clients(id),
        FOREIGN KEY(article_id) REFERENCES articles(id)
      );
    `);

    console.log("Base de datos Kiosko inicializada correctamente.");
    return db;
  } catch (error) {
    console.error("Error inicializando la base de datos", error);
    throw error;
  }
};
