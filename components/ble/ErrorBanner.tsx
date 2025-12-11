import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Pressable, StyleSheet } from "react-native";

interface ErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) {
    return null;
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.errorText}>{error}</ThemedText>
      <Pressable onPress={onDismiss} style={styles.dismissButton}>
        <ThemedText style={styles.dismissText}>✕</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ff6b6b",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errorText: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
  },
  dismissButton: {
    padding: 4,
  },
  dismissText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
