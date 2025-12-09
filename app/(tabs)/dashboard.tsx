import { useCodigoInventario } from "@/contexts/CondigoInventarioContext";
import { useInventarios } from "@/contexts/InventariosContext";
import { useDataBase } from "@/database/DatabaseContext";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, View } from "react-native";

type Realizado = {
  Realizado: number;
  Total: number;
  centroDeCustos: string;
  subdivisao: string;
};

export default function Dashboard() {
  const db = useDataBase();
  const { codigo } = useCodigoInventario();
  const { inventarios } = useInventarios();

  const [ativos, setAtivos] = useState<Realizado[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!db) return;
      const getAtivosInventarios = async () => {
        try {
          const result: Realizado[] = await db.getAllAsync(`
            SELECT
              centroDeCustos,
              subdivisao,
              SUM(Total) AS Total,
              SUM(Realizado) AS Realizado
            FROM
            (
              SELECT DISTINCT
                B.centroDeCustos,
                B.subdivisao,
                B.codigo,
                1 AS Total,
                IIF(C.subdivisao IS NULL,0,1) AS Realizado
              FROM
                tbAtivos AS A
              INNER JOIN
              (
                SELECT
                  codigo,
                  centroDeCustos,
                  subdivisao
                FROM
                  tbCentrosInventarios
                WHERE
                  codigo = '${codigo}'
              ) AS B
              ON
              (
                B.centroDeCustos = A.centroDeCustos AND
                B.subdivisao = A.subdivisao
              )
              LEFT JOIN
                tbAtivosInventario AS C
              ON
              (
                C.codigo_invent = B.codigo AND
                C.codigo_ativo = A.codigo AND
                C.centroDeCustos = A.centroDeCustos AND
                C.subdivisao = A.subdivisao
              )
            ) AS A
            GROUP BY
              centroDeCustos,
              subdivisao
            ORDER BY
              centroDeCustos, 
              subdivisao;
          `);

          setAtivos(result);
        } catch (error) {
          console.log("ERRO AO BUSCAR ATIVOS", error);
        }
      };

      getAtivosInventarios();
      return () => {};
    }, [codigo, db])
  );

  useFocusEffect(useCallback(() => {
    const getAtivosInventariados = async () => {
      const result = await db.getAllAsync(`
        SELECT * FROM tbAtivosInventario;
        `)

        console.log("ATIVOS LIDOS", result)
    }

    getAtivosInventariados();
  }, []))

  return (
    <View style={{ borderColor: "black", borderWidth: 1 }}>
      {ativos.map((a, index) => (
        <View
          key={index}
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 20 }}
        >
          <View style={{ padding: 10, width: 80 }}>
            <Text>{a.centroDeCustos}</Text>
            <Text>{a.subdivisao}</Text>
          </View>
          <View
            style={{
              overflow: "visible",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              width:
                ((a.Realizado * 100) / a.Total) * 3.3 === 0
                  ? 5
                  : ((a.Realizado * 100) / a.Total) * 3.3,
              backgroundColor: "lightblue",
              height: 15,
            }}
          >
            <Text>{((a.Realizado * 100) / a.Total)}%</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
