import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StyleSheet } from "react-native";

export function PlatformNotSupported() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        BLE Not Supported
      </ThemedText>
      <ThemedText style={styles.message}>
        Bluetooth Low Energy is not available on web browsers.
      </ThemedText>
      <ThemedText style={styles.message}>
        Please use this app on an iOS or Android device to access BLE
        functionality.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    marginBottom: 16,
  },
  message: {
    textAlign: "center",
    marginBottom: 8,
  },
});
