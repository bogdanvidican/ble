import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import type { BLEDevice } from "@/types/ble";
import { formatRSSI } from "@/utils/ble-utils";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet } from "react-native";

interface DeviceListItemProps {
  device: BLEDevice;
  onPress: () => void;
  isConnected: boolean;
}

export function DeviceListItem({
  device,
  onPress,
  isConnected,
}: DeviceListItemProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const signalStrength = formatRSSI(device.rssi);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="defaultSemiBold" style={styles.deviceName}>
            {device.name || "Unknown Device"}
          </ThemedText>
          <ThemedView style={styles.rssiContainer}>
            <ThemedText style={styles.rssi}>{device.rssi} dBm</ThemedText>
            <ThemedText style={styles.signalStrength}>
              ({signalStrength})
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <ThemedView style={styles.footer}>
          <ThemedText style={styles.deviceId}>{device.id}</ThemedText>
          {isConnected && (
            <ThemedView style={styles.connectedBadge}>
              <ThemedText style={styles.connectedText}>Connected</ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 8,
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.7,
  },
  container: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.2)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  deviceName: {
    flex: 1,
    fontSize: 16,
  },
  rssiContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rssi: {
    fontSize: 14,
  },
  signalStrength: {
    fontSize: 12,
    opacity: 0.7,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deviceId: {
    fontSize: 12,
    opacity: 0.7,
  },
  connectedBadge: {
    backgroundColor: "#0a7ea4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  connectedText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "600",
  },
});
