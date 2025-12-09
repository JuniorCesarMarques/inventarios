import { Ativo } from "@/types";
import React, { useEffect, useState } from "react";
import { Button, Modal, StyleSheet, Text, TextInput, View } from "react-native";

import { useDataBase } from "@/database/DatabaseContext";
import { Picker } from "@react-native-picker/picker";

import EditModal from "@/components/EditModal";
import ListaAtivos from "@/components/ListaAtivos";
import { useCodigoInventario } from "@/contexts/CondigoInventarioContext";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Controller, SubmitHandler, useForm } from "react-hook-form";

import * as Location from "expo-location";
import { LocationObjectCoords } from "expo-location";
import { useInventarios } from "@/contexts/InventariosContext";

export type FormData = {
  codigo: number;
  descricao: string;
  dataHoraCriacao: string;
  dataHoraAtualizacao: string;
  centroDeCustos: string;
  subdivisao: string;
  aplica: number;
};

type PrecisePoint = {
  coords: LocationObjectCoords;
  timestamp: number;
};

type LocationError = {
  error: string;
};

export default function TelaInventario() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

    const db = useDataBase();
    const { inventarios } = useInventarios();

  const [addModal, setAddModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<boolean>(false);

  const [inventarioAtual, setInventarioAtual] = useState<number | null>(null);

  const [ativos, setAtivos] = useState<Ativo[]>([]);

  const { setCodigo, codigo } = useCodigoInventario();

  const [bestPoint, setBestPoint] = useState<PrecisePoint | LocationError>();
  const [loading, setLoading] = useState<boolean>(true);


  useEffect(() => {
    (async () => {
      // 1. Permissão
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setBestPoint({ error: "Permissão negada" });
        setLoading(false);
        return;
      }

      // 2. Coletar múltiplos pontos
      const points = [];

      for (let i = 0; i < 5; i++) {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
          mayShowUserSettingsDialog: true,
        });

        points.push(loc);

        // Espera 0.5s entre cada leitura
        await new Promise((res) => setTimeout(res, 500));
      }

      // 3. Escolher o ponto com a menor precisão (melhor)
      const winner = points.sort(
        (a, b) => a.coords.accuracy! - b.coords.accuracy!
      )[0];

      setBestPoint(winner);
      setLoading(false);
    })();
  }, []);


  useEffect(() => {
    if (!codigo) return;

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
      codigo = '${codigo}' 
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
    };
    getAtivos();
  }, [inventarioAtual]);

  const dataHora = new Date().toISOString();

  const criarInventario = async (data: FormData) => {
    db.execAsync(
      `INSERT INTO tbInventarios
          (codigo, descricao, status, dataHoraCriacao, dataHoraAtualizacao) VALUES (
          '${data.codigo}', '${
        data.descricao
      }', '${0}', '${dataHora}', '${dataHora}');`
    );
  };

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    criarInventario(data);
  };

  const handleFilter = (index: number | null) => {

    console.log("INDEX", index)

    if(index !== null) {
      setCodigo(inventarios[index].codigo);
    }
    setInventarioAtual(index);
  };

  const leitura = async () => {
    const numeroRandomico = Math.floor(Math.random() * ativos.length);
    const inventario = inventarios[inventarioAtual as number];

    // Impede undefined ou erro
  if (!bestPoint || "error" in bestPoint) {
    console.log("Localização ainda não carregada ou houve erro.");
    return;
  }

  const { latitude, longitude, accuracy } = bestPoint.coords;
  const timestamp = bestPoint.timestamp;

  const localizacao = `${latitude},${longitude},${accuracy},${timestamp}`;

    try {
      await db.execAsync(`
      INSERT INTO tbAtivosInventario
       (codigo_invent, codigo_ativo, localizacao, centroDeCustos, subdivisao, dataHoraInventariado)
       VALUES
       ('${inventario?.codigo}', '${ativos[numeroRandomico]?.codigo}', '${localizacao}', '${ativos[numeroRandomico].centroDeCustos}', '${ativos[numeroRandomico].subdivisao}', '${ativos[numeroRandomico].dataHoraInventariado}')
      `);

      const ativosInventario = await db.getAllAsync(`
          SELECT * FROM tbAtivosInventario;
        `)

      console.log("LEITURA FEITA", ativosInventario)

    } catch (err) {
      console.log(err);
    }
  };


  return (
    <View style={styles.container}>
      <View
        style={{ display: "flex", flexDirection: "row", gap: 5, padding: 5 }}
      >
        <Picker
          onValueChange={(value: number) => handleFilter(value)}
          style={{ width: "40%" }}
        >
          <Picker.Item label="Selecione um inventário" value={null} />
          {inventarios?.map((i, index) => (
            <Picker.Item
              label={i.codigo + " " + "-" + " " + i.descricao}
              value={index}
            />
          ))}
        </Picker>
        <Button title="+" onPress={() => setAddModal(true)} />
        {inventarioAtual !== null && (
          <AntDesign
            onPress={() => setEditModal(true)}
            style={{ backgroundColor: "#2196F3" }}
            name="edit"
            size={24}
            color="white"
          />
        )}
        <Button title="Leitura" onPress={() => leitura()} />
      </View>

      <Modal
        visible={addModal}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModal(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={{ marginBottom: 10, fontWeight: "bold" }}>
              Novo inventário
            </Text>
            <Controller
              control={control}
              name="codigo"
              rules={{ required: "O código é obrigatório" }}
              render={({
                field: { onChange, onBlur, value },
                fieldState: { error },
              }) => (
                <>
                  <TextInput
                    placeholder="Código"
                    style={[styles.input, error && styles.inputError]}
                    value={value?.toString()}
                    onChangeText={(text) => onChange(Number(text))}
                    onBlur={onBlur}
                  />
                  {error && (
                    <Text style={styles.errorText}>{error.message}</Text>
                  )}
                </>
              )}
            />
            <Controller
              control={control}
              name="descricao"
              rules={{ required: "A descrição é obrigatória" }}
              render={({
                field: { onChange, onBlur, value },
                fieldState: { error },
              }) => (
                <>
                  <TextInput
                    placeholder="Descrição"
                    style={[styles.input, error && styles.inputError]}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                  {error && (
                    <Text style={styles.errorText}>{error.message}</Text>
                  )}
                </>
              )}
            />

            <Button
              title="Criar"
              onPress={() => {
                handleSubmit(onSubmit)();
                setAddModal(false);
              }}
            />

            <View
              style={{
                alignSelf: "flex-start",
                position: "absolute",
                right: 0,
              }}
            >
              <Button
                title="X"
                color="red"
                onPress={() => {
                  setAddModal(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {inventarioAtual !== null && (
        <EditModal
          editModal={editModal}
          setEditModal={setEditModal}
          inventarioAtual={inventarioAtual}
        />
      )}

      {/* {false && (
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View>
            <View>
              <View style={styles.tableColums}>
                <Text style={styles.cell}>Código</Text>
                <Text style={styles.cell}>Descrição</Text>
                <Text style={styles.cell}>Data</Text>
                <Text style={styles.cell}>Status</Text>
              </View>

              <View style={styles.inventarioContainer}>
                <Text style={styles.cell}>
                  {inventarios[inventarioAtual].codigo}
                </Text>
                <Text style={styles.cell}>
                  {inventarios[inventarioAtual].descricao}
                </Text>
                <Text style={styles.cell}>
                  {inventarios[inventarioAtual].dataHoraCriacao}
                </Text>
                <Text style={styles.cell}>
                  {inventarios[inventarioAtual].status ? "" : "pendente"}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )} */}

      {inventarioAtual !== null && (
        <ListaAtivos inventarioAtual={inventarios[inventarioAtual]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    height: "100%",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "gray",
    padding: 10,
    marginBottom: 8,
    width: "80%",
  },
  tableColums: {
    borderWidth: 1,
    borderColor: "gray",
    display: "flex",
    flexDirection: "row",
    gap: 10,
  },
  cell: {
    width: 120,
  },
  inventarioContainer: {
    borderWidth: 1,
    borderColor: "gray",
    display: "flex",
    flexDirection: "row",
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 6,
    padding: 10,
    marginBottom: 15,
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "80%",
    padding: 20,
    backgroundColor: "white",
    borderRadius: 10,
  },
});
