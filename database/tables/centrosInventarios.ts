export const createTableCentrosInventarios = async (db: any) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tbCentrosInventarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo INTEGER NOT NULL,
      centroDeCustos TEXT,
      subdivisao TEXT
    );
  `);
};