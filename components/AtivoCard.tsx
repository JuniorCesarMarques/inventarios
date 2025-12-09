import { Ativo } from "@/types";
import { StyleSheet, Text, View } from "react-native";

export default function AtivoCard({ ativo }: { ativo: Ativo }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.cell, styles.cellCodigo]} numberOfLines={1} ellipsizeMode="tail">
        {ativo.codigo}
      </Text>
      <Text style={[styles.cell, styles.cellNome]} numberOfLines={1} ellipsizeMode="tail">
        {ativo.descricao}
      </Text>
      <Text style={[styles.cell, styles.cellDescricao]} numberOfLines={1} ellipsizeMode="tail">
        {ativo.centroDeCustos}
      </Text>
      <Text style={[styles.cell, styles.cellCategoria]} numberOfLines={1} ellipsizeMode="tail">
        {ativo.subdivisao}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  cell: {
    fontSize: 14,
    color: "#222",
    paddingHorizontal: 6,
  },
  cellCodigo: { flex: 1.2 },
  cellNome: { flex: 2 },
  cellDescricao: { flex: 2.5 },
  cellCategoria: { flex: 1.5 },
  cellLocalizacao: { flex: 1.5 },
  cellResponsavel: { flex: 1.8 },
  cellData: { flex: 1.5 },
});
