import { DeviceListItem } from "@/components/ble/DeviceListItem";
import { ErrorBanner } from "@/components/ble/ErrorBanner";
import { PlatformNotSupported } from "@/components/ble/PlatformNotSupported";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useBLEContext } from "@/context/ble";
import { useBLEPermissions } from "@/hooks/useBlePermissions";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ScannerScreen() {
  const router = useRouter();
  const { hasPermission, requestPermission, permissionStatus } =
    useBLEPermissions();
  const {
    devices,
    connectedDevice,
    scanState,
    error,
    startScan,
    stopScan,
    connectToDevice,
    clearError,
  } = useBLEContext();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (permissionStatus === "checking") {
      return;
    }
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, permissionStatus, requestPermission]);

  if (Platform.OS === "web") {
    return <PlatformNotSupported />;
  }

  const handleScanToggle = async () => {
    if (scanState === "scanning") {
      await stopScan();
    } else {
      await startScan();
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await startScan();
    setIsRefreshing(false);
  };

  const handleDevicePress = async (deviceId: string) => {
    await connectToDevice(deviceId);
    router.push("/(tabs)/explore");
  };

  const sortedDevices = [...devices].sort((a, b) => b.rssi - a.rssi);

  const renderEmpty = () => {
    if (scanState === "scanning") {
      return (
        <ThemedView style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <ThemedText style={styles.emptyText}>
            Scanning for devices...
          </ThemedText>
        </ThemedView>
      );
    }

    return (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>
          No devices found. Tap \&quot;Start Scan\&quot; to search for BLE
          devices.
        </ThemedText>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ErrorBanner error={error} onDismiss={clearError} />

      <ThemedView style={styles.header}>
        <ThemedText type="title">BLE Scanner</ThemedText>
        <Pressable
          style={[
            styles.scanButton,
            scanState === "scanning" && styles.scanButtonActive,
          ]}
          onPress={handleScanToggle}
          disabled={!hasPermission}
        >
          {scanState === "scanning" ? (
            <View style={styles.scanningContainer}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.buttonText}>Scanning...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Start Scan</Text>
          )}
        </Pressable>
      </ThemedView>

      <FlatList
        data={sortedDevices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DeviceListItem
            device={item}
            onPress={() => handleDevicePress(item.id)}
            isConnected={connectedDevice?.id === item.id}
          />
        )}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            enabled={hasPermission}
          />
        }
        contentContainerStyle={
          sortedDevices.length === 0 ? styles.emptyList : styles.list
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    gap: 12,
  },
  scanButton: {
    backgroundColor: "#0a7ea4",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  scanButtonActive: {
    backgroundColor: "#ff6b6b",
  },
  scanningContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  list: {
    paddingBottom: 16,
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyTitle: {
    marginBottom: 12,
  },
  emptyText: {
    textAlign: "center",
    marginBottom: 16,
  },
  permissionButton: {
    backgroundColor: "#0a7ea4",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
});
