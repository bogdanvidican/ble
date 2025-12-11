import { ErrorBanner } from "@/components/ble/ErrorBanner";
import { PlatformNotSupported } from "@/components/ble/PlatformNotSupported";
import { ServiceListItem } from "@/components/ble/service-list-item";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useBLEContext } from "@/context/ble";
import { useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, StyleSheet } from "react-native";

export default function DetailsScreen() {
  const router = useRouter();
  const {
    connectedDevice,
    connectionStatus,
    services,
    error,
    disconnectDevice,
    clearError,
  } = useBLEContext();

  if (Platform.OS === "web") {
    return <PlatformNotSupported />;
  }

  const handleDisconnect = async () => {
    await disconnectDevice();
    router.push("/(tabs)");
  };

  if (!connectedDevice || connectionStatus === "disconnected") {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.emptyContainer}>
          <ThemedText type="title" style={styles.emptyTitle}>
            No Device Connected
          </ThemedText>
          <ThemedText style={styles.emptyText}>
            Go to the Scanner tab and connect to a BLE device to view its
            services and characteristics.
          </ThemedText>
          <Pressable
            style={styles.scannerButton}
            onPress={() => router.push("/(tabs)")}
          >
            <ThemedText style={styles.buttonText}>Go to Scanner</ThemedText>
          </Pressable>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ErrorBanner error={error} onDismiss={clearError} />

      <ThemedView style={styles.header}>
        <ThemedView>
          <ThemedText type="title">Device Details</ThemedText>
          <ThemedText style={styles.deviceName}>
            {connectedDevice.name || "Unknown Device"}
          </ThemedText>
          <ThemedText style={styles.deviceId}>{connectedDevice.id}</ThemedText>
        </ThemedView>
        <Pressable style={styles.disconnectButton} onPress={handleDisconnect}>
          <ThemedText style={styles.buttonText}>Disconnect</ThemedText>
        </Pressable>
      </ThemedView>

      <ScrollView style={styles.servicesContainer}>
        {connectionStatus === "connecting" && (
          <ThemedView style={styles.loadingContainer}>
            <ThemedText>Connecting to device...</ThemedText>
          </ThemedView>
        )}

        {connectionStatus === "connected" && services.length === 0 && (
          <ThemedView style={styles.loadingContainer}>
            <ThemedText>Discovering services...</ThemedText>
          </ThemedView>
        )}

        {connectionStatus === "connected" && services.length > 0 && (
          <ThemedView style={styles.servicesList}>
            <ThemedText type="subtitle" style={styles.servicesTitle}>
              Services ({services.length})
            </ThemedText>
            {services.map((service) => (
              <ServiceListItem key={service.uuid} service={service} />
            ))}
          </ThemedView>
        )}

        {connectionStatus === "error" && (
          <ThemedView style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>
              Failed to connect to device. Please try again.
            </ThemedText>
            <Pressable
              style={styles.retryButton}
              onPress={() => router.push("/(tabs)")}
            >
              <ThemedText style={styles.buttonText}>Back to Scanner</ThemedText>
            </Pressable>
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(128, 128, 128, 0.2)",
    gap: 12,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 8,
  },
  deviceId: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  disconnectButton: {
    backgroundColor: "#ff6b6b",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  servicesContainer: {
    flex: 1,
  },
  servicesList: {
    padding: 16,
  },
  servicesTitle: {
    marginBottom: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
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
    marginBottom: 20,
  },
  scannerButton: {
    backgroundColor: "#0a7ea4",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#ff6b6b",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#0a7ea4",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
});
