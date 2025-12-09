import { createContext, useContext, useEffect, useState } from "react";
import { initDb } from "./db";
import { SQLiteDatabase } from "expo-sqlite";

const DatabaseContext = createContext<SQLiteDatabase | null>(null);

export default function DatabaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const [db, setDb] = useState<SQLiteDatabase | null>(null);

useEffect(() => {
  const getDb = async () => {
    const db = await initDb();
    setDb(db);
  }

  getDb()
}, []);

if(!db) return null;

  return (
    <DatabaseContext.Provider value={db}>
      {children}
    </DatabaseContext.Provider>
  );
}

export const useDataBase = () => {
    const context = useContext(DatabaseContext);
    if(!context) {
        throw new Error("useDataBase deve ser usado dentro de um <DatabaseProvider>");
    }
    return context;
}