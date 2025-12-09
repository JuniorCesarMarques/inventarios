import { useDataBase } from "@/database/DatabaseContext";
import { Ativo, Inventario } from "@/types";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import AtivoCard from "./AtivoCard";

export default function ListaAtivos({
  inventarioAtual,
}: {
  inventarioAtual: Inventario;
}) {
  const db = useDataBase();
  const [ativos, setAtivos] = useState<Ativo[]>([]);

    useEffect(() => {
      const getAtivos = async () => {
        const rows: Ativo[] = await db.getAllAsync(`SELECT DISTINCT
  A.*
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
		codigo = '${inventarioAtual.codigo}'
) AS B
ON
(
	B.centroDeCustos = A.centroDeCustos AND
	B.subdivisao = A.subdivisao
)
ORDER BY
	centroDeCustos, 
	subdivisao;`);
        setAtivos(rows);
        console.log("ROWS ===>", rows);
      };
      getAtivos();
    }, [inventarioAtual]);


  console.log("INVENTARIO ATUAL", inventarioAtual);

  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ padding: 10 }}
      showsHorizontalScrollIndicator={true}
    >
      <ScrollView showsVerticalScrollIndicator={true}>
        <View style={styles.container}>
          <View style={styles.rowHeader}>
            <Text style={[styles.cellHeader, styles.cellHeaderCodigo]}>
              Código
            </Text>
            <Text style={[styles.cellHeader, styles.cellHeaderDescricao]}>
              Descrição
            </Text>
            <Text style={[styles.cellHeader, styles.cellHeaderCategoria]}>
              Centro de custos
            </Text>
            <Text style={[styles.cellHeader, styles.cellHeaderLocalizacao]}>
              Subdivisão
            </Text>
          </View>
          {ativos.map((ativo, index) => (
            <AtivoCard key={index} ativo={ativo} />
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    padding: 16,
  },

  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    width: 1000,
  },
  rowHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "baseline",
  },
  cellHeader: {
    flex: 1,
    fontWeight: "600",
    fontSize: 14,
    color: "#334155",
    textAlign: "left",
    paddingHorizontal: 6,
  },
  cellHeaderCodigo: { flex: 1.2 },
  cellHeaderDescricao: { flex: 2.5 },
  cellHeaderCategoria: { flex: 1.5 },
  cellHeaderLocalizacao: { flex: 1.5 },
});
