import { useBLEManager } from "@/hooks/useBleManager";
import type {
  BLEDevice,
  BLEService,
  ConnectionStatus,
  ScanState,
} from "@/types/ble";
import React, { createContext, useCallback, useContext, useState } from "react";

interface BLEContextValue {
  devices: BLEDevice[];
  connectedDevice: BLEDevice | null;
  connectionStatus: ConnectionStatus;
  scanState: ScanState;
  services: BLEService[];
  error: string | null;
  startScan: () => Promise<void>;
  stopScan: () => Promise<void>;
  connectToDevice: (deviceId: string) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  readCharacteristic: (
    serviceUUID: string,
    charUUID: string
  ) => Promise<number[]>;
  clearError: () => void;
}

const BLEContext = createContext<BLEContextValue | undefined>(undefined);

export function BLEProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<BLEDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BLEDevice | null>(
    null
  );
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [services, setServices] = useState<BLEService[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleDeviceDiscovered = useCallback((device: BLEDevice) => {
    setDevices((prev) => {
      const existingIndex = prev.findIndex((d) => d.id === device.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = device;
        return updated;
      }
      return [...prev, device];
    });
  }, []);

  const handleScanStopped = useCallback(() => {
    setScanState("stopped");
  }, []);

  const handleDeviceConnected = useCallback((deviceId: string) => {
    setConnectionStatus("connected");
  }, []);

  const handleDeviceDisconnected = useCallback((deviceId: string) => {
    setConnectionStatus("disconnected");
    setConnectedDevice(null);
    setServices([]);
  }, []);

  const bleManager = useBLEManager({
    onDeviceDiscovered: handleDeviceDiscovered,
    onScanStopped: handleScanStopped,
    onDeviceConnected: handleDeviceConnected,
    onDeviceDisconnected: handleDeviceDisconnected,
  });

  const startScan = async () => {
    try {
      setError(null);
      setDevices([]);
      setScanState("scanning");
      console.log("[Context] Calling bleManager.startScan()");
      await bleManager.startScan();
      console.log("[Context] bleManager.startScan() completed");
    } catch (err) {
      console.error("[Context] Scan error:", err);
      setError(err instanceof Error ? err.message : "Failed to start scan");
      setScanState("idle");
    }
  };

  const stopScan = async () => {
    try {
      await bleManager.stopScan();
      setScanState("stopped");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to stop scan");
    }
  };

  const connectToDevice = async (deviceId: string) => {
    try {
      setError(null);
      setConnectionStatus("connecting");

      if (scanState === "scanning") {
        await bleManager.stopScan();
        setScanState("stopped");
      }

      const device = devices.find((d) => d.id === deviceId);
      if (!device) {
        throw new Error("Device not found");
      }

      await bleManager.connect(deviceId);
      setConnectedDevice(device);
      setConnectionStatus("connected");

      const retrievedServices = await bleManager.retrieveServices(deviceId);
      setServices(retrievedServices);
    } catch (err) {
      setConnectionStatus("error");
      setConnectedDevice(null);
      setError(
        err instanceof Error ? err.message : "Failed to connect to device"
      );
    }
  };

  const disconnectDevice = async () => {
    if (!connectedDevice) {
      return;
    }

    try {
      setError(null);
      await bleManager.disconnect(connectedDevice.id);
      setConnectionStatus("disconnected");
      setConnectedDevice(null);
      setServices([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect");
    }
  };

  const readCharacteristic = async (
    serviceUUID: string,
    charUUID: string
  ): Promise<number[]> => {
    if (!connectedDevice) {
      throw new Error("No device connected");
    }

    try {
      setError(null);
      const data = await bleManager.read(
        connectedDevice.id,
        serviceUUID,
        charUUID
      );

      setServices((prev) =>
        prev.map((service) =>
          service.uuid === serviceUUID
            ? {
                ...service,
                characteristics: service.characteristics.map((char) =>
                  char.uuid === charUUID ? { ...char, value: data } : char
                ),
              }
            : service
        )
      );

      return data;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to read characteristic"
      );
      throw err;
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: BLEContextValue = {
    devices,
    connectedDevice,
    connectionStatus,
    scanState,
    services,
    error,
    startScan,
    stopScan,
    connectToDevice,
    disconnectDevice,
    readCharacteristic,
    clearError,
  };

  return <BLEContext.Provider value={value}>{children}</BLEContext.Provider>;
}

export function useBLEContext() {
  const context = useContext(BLEContext);
  if (context === undefined) {
    throw new Error("useBLEContext must be used within a BLEProvider");
  }
  return context;
}
