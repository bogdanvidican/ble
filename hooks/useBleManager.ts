import { SCAN_OPTIONS } from "@/constants/ble";
import type { BLECharacteristic, BLEDevice, BLEService } from "@/types/ble";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import BleManager from "react-native-ble-manager";

interface UseBLEManagerProps {
  onDeviceDiscovered: (device: BLEDevice) => void;
  onScanStopped: () => void;
  onDeviceConnected: (deviceId: string) => void;
  onDeviceDisconnected: (deviceId: string) => void;
}

export function useBLEManager({
  onDeviceDiscovered,
  onScanStopped,
  onDeviceConnected,
  onDeviceDisconnected,
}: UseBLEManagerProps) {
  const isInitialized = useRef(false);
  const bluetoothState = useRef<string>("unknown");

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const initBLE = async () => {
      if (!isInitialized.current) {
        console.log("[BLE] Initializing BleManager...");
        try {
          await BleManager.start({ showAlert: false });
          console.log("[BLE] BleManager.start() completed");
          await new Promise((resolve) => setTimeout(resolve, 500));
          const state = await BleManager.checkState();
          bluetoothState.current = state;
          console.log("[BLE] Bluetooth state:", state);

          isInitialized.current = true;
          console.log("[BLE] BleManager ready");
        } catch (error) {
          console.error("[BLE] Init error:", error);
        }
      }
    };

    initBLE();

    console.log("[BLE] Setting up event listeners...");

    const stateListener = BleManager.onDidUpdateState((args: any) => {
      console.log("[BLE] Bluetooth state changed:", args.state);
      bluetoothState.current = args.state;
    });

    const discoverListener = BleManager.onDiscoverPeripheral(
      (peripheral: any) => {
        const device: BLEDevice = {
          id: peripheral.id,
          name: peripheral.name || peripheral.advertising?.localName || null,
          rssi: peripheral.rssi,
        };
        onDeviceDiscovered(device);
      }
    );

    const stopScanListener = BleManager.onStopScan(() => {
      console.log("[BLE] Scan stopped (event fired)");
      onScanStopped();
    });

    const connectListener = BleManager.onConnectPeripheral((args: any) => {
      onDeviceConnected(args.peripheral);
    });

    const disconnectListener = BleManager.onDisconnectPeripheral(
      (args: any) => {
        onDeviceDisconnected(args.peripheral);
      }
    );

    return () => {
      stateListener.remove();
      discoverListener.remove();
      stopScanListener.remove();
      connectListener.remove();
      disconnectListener.remove();
    };
  }, [
    onDeviceDiscovered,
    onScanStopped,
    onDeviceConnected,
    onDeviceDisconnected,
  ]);

  const startScan = async (): Promise<void> => {
    if (!isInitialized.current) {
      console.log("[BLE] Waiting for initialization...");
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    if (
      bluetoothState.current !== "on" &&
      bluetoothState.current !== "PoweredOn"
    ) {
      console.log(
        "[BLE] Bluetooth not ready, current state:",
        bluetoothState.current
      );
      throw new Error(
        `Bluetooth is not enabled. State: ${bluetoothState.current}`
      );
    }

    console.log("[BLE] Starting scan...");
    await BleManager.scan(SCAN_OPTIONS);
    console.log("[BLE] Scan started");
  };

  const stopScan = async (): Promise<void> => {
    if (Platform.OS === "web") {
      return;
    }

    try {
      await BleManager.stopScan();
      console.log("Scan stopped");
    } catch (error) {
      console.error("Scan stop error:", error);
      throw error;
    }
  };

  const connect = async (deviceId: string): Promise<void> => {
    if (Platform.OS === "web") {
      throw new Error("BLE is not supported on web");
    }

    try {
      await BleManager.connect(deviceId);
      console.log("Connected to device:", deviceId);
    } catch (error) {
      console.error("Connection error:", error);
      throw error;
    }
  };

  const disconnect = async (deviceId: string): Promise<void> => {
    if (Platform.OS === "web") {
      return;
    }

    try {
      await BleManager.disconnect(deviceId);
      console.log("Disconnected from device:", deviceId);
    } catch (error) {
      console.error("Disconnect error:", error);
      throw error;
    }
  };

  const retrieveServices = async (deviceId: string): Promise<BLEService[]> => {
    if (Platform.OS === "web") {
      throw new Error("BLE is not supported on web");
    }

    try {
      const peripheralInfo = await BleManager.retrieveServices(deviceId);
      const services: BLEService[] = [];

      if (peripheralInfo.characteristics) {
        const serviceMap = new Map<string, BLECharacteristic[]>();

        peripheralInfo.characteristics.forEach((char: any) => {
          const characteristic: BLECharacteristic = {
            uuid: char.characteristic,
            properties: {
              Read: char.properties.Read,
              Write: char.properties.Write,
              Notify: char.properties.Notify,
              Indicate: char.properties.Indicate,
              WriteWithoutResponse: char.properties.WriteWithoutResponse,
            },
          };

          if (!serviceMap.has(char.service)) {
            serviceMap.set(char.service, []);
          }
          serviceMap.get(char.service)!.push(characteristic);
        });

        serviceMap.forEach((characteristics, serviceUUID) => {
          services.push({
            uuid: serviceUUID,
            characteristics,
          });
        });
      }

      return services;
    } catch (error) {
      console.error("Retrieve services error:", error);
      throw error;
    }
  };

  const read = async (
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string
  ): Promise<number[]> => {
    if (Platform.OS === "web") {
      throw new Error("BLE is not supported on web");
    }

    try {
      const data = await BleManager.read(
        deviceId,
        serviceUUID,
        characteristicUUID
      );
      return data;
    } catch (error) {
      console.error("Read error:", error);
      throw error;
    }
  };

  return {
    startScan,
    stopScan,
    connect,
    disconnect,
    retrieveServices,
    read,
  };
}
