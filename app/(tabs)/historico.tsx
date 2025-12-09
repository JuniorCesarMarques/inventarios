import React, { useEffect } from "react";
import { Text, View, Button, PermissionsAndroid, Platform } from "react-native";
import { BleManager } from "react-native-ble-plx";

const manager = new BleManager();

export default function BluetoothTest() {
  async function requestPermissions() {
    if (Platform.OS === "android") {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
    }
  }

  useEffect(() => {
    requestPermissions();
  }, []);

  function scanDevices() {
    manager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log("Erro:", error);
        return;
      }
      console.log("Encontrado:", device?.name, device?.id);
    });
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Procurar dispositivos Bluetooth" onPress={scanDevices} />
      <Text>Veja os dispositivos no console.</Text>
    </View>
  );
}
