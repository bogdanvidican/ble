import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useBLEContext } from "@/context/ble";
import type { BLECharacteristic } from "@/types/ble";
import { getCharacteristicName } from "@/utils/ble-utils";
import { useState } from "react";
import { Alert, Pressable, StyleSheet } from "react-native";

interface CharacteristicItemProps {
  characteristic: BLECharacteristic;
  serviceUUID: string;
}

export function CharacteristicItem({
  characteristic,
  serviceUUID,
}: CharacteristicItemProps) {
  const { readCharacteristic } = useBLEContext();
  const [isLoading, setIsLoading] = useState(false);

  const charName = getCharacteristicName(characteristic.uuid);
  const isStandardChar = charName !== characteristic.uuid;
  const displayName = isStandardChar
    ? charName
    : `Characteristic (${characteristic.uuid})`;

  const handleRead = async () => {
    try {
      setIsLoading(true);
      await readCharacteristic(serviceUUID, characteristic.uuid);
    } catch (error) {
      Alert.alert(
        "Read Error",
        error instanceof Error ? error.message : "Failed to read"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="defaultSemiBold" style={styles.charName}>
          {displayName}
        </ThemedText>
        <ThemedView style={styles.properties}>
          {characteristic.properties.Read && (
            <ThemedView style={styles.propertyBadge}>
              <ThemedText style={styles.propertyText}>Read</ThemedText>
            </ThemedView>
          )}
          {(characteristic.properties.Write ||
            characteristic.properties.WriteWithoutResponse) && (
            <ThemedView style={styles.propertyBadge}>
              <ThemedText style={styles.propertyText}>Write</ThemedText>
            </ThemedView>
          )}
          {(characteristic.properties.Notify ||
            characteristic.properties.Indicate) && (
            <ThemedView style={styles.propertyBadge}>
              <ThemedText style={styles.propertyText}>Notify</ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>

      <ThemedText style={styles.uuid}>{characteristic.uuid}</ThemedText>

      {characteristic.value && (
        <ThemedView style={styles.valueContainer}>
          <ThemedText style={styles.valueLabel}>Value:</ThemedText>
          <ThemedText style={styles.value}>{characteristic.value}</ThemedText>
        </ThemedView>
      )}

      <ThemedView style={styles.actions}>
        {characteristic.properties.Read && (
          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.readButton,
              pressed && styles.buttonPressed,
              isLoading && styles.buttonDisabled,
            ]}
            onPress={handleRead}
            disabled={isLoading}
          >
            <ThemedText style={styles.buttonText}>Read</ThemedText>
          </Pressable>
        )}
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.2)",
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  charName: {
    flex: 1,
    fontSize: 14,
  },
  properties: {
    flexDirection: "row",
    gap: 4,
  },
  propertyBadge: {
    backgroundColor: "#0a7ea4",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  propertyText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "600",
  },
  uuid: {
    fontSize: 11,
    opacity: 0.7,
    marginBottom: 8,
  },
  valueContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  valueLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  value: {
    fontSize: 12,
    fontFamily: "monospace",
  },
  actions: {
    gap: 8,
  },
  writeContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(128, 128, 128, 0.3)",
    borderRadius: 4,
    padding: 8,
    fontSize: 12,
    color: "#000",
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignItems: "center",
  },
  readButton: {
    backgroundColor: "#0a7ea4",
  },
  writeButton: {
    backgroundColor: "#0a7ea4",
  },
  notifyButton: {
    backgroundColor: "#888",
  },
  notifyActiveButton: {
    backgroundColor: "#ff6b6b",
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});
