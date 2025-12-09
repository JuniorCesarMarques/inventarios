export const createTableAtivosInventario = async (db: any) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tbAtivosInventario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_invent TEXT NOT NULL,
    codigo_ativo TEXT NOT NULL,
    localizacao TEXT,
    centroDeCustos TEXT,
    subdivisao TEXT,
    dataHoraInventariado TEXT
    );
        `);
};
