import * as SQLite from "expo-sqlite";
import { createTableAtivos } from "./tables/ativos";
import { createTableInventarios } from "./tables/inventatios";
import { createTableCentrosInventarios } from "./tables/centrosInventarios";
import { createTableAtivosInventario } from "./tables/ativosInventario";

let db: any;

//  DROP TABLE IF EXISTS tbAtivos;

export const initDb = async () => {
  db = await SQLite.openDatabaseAsync("db_inventario_ativos");

  await createTableAtivos(db);
  await createTableInventarios(db);
  await createTableCentrosInventarios(db);
  await createTableAtivosInventario(db);

  console.log("TABELAS CRIADAS")

  return db;
};



