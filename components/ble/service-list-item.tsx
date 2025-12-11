import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Collapsible } from "@/components/ui/collapsible";
import type { BLEService } from "@/types/ble";
import { getServiceName } from "@/utils/ble-utils";
import { StyleSheet } from "react-native";
import { CharacteristicItem } from "./CharacteristicItem";

interface ServiceListItemProps {
  service: BLEService;
}

export function ServiceListItem({ service }: ServiceListItemProps) {
  const serviceName = getServiceName(service.uuid);
  const isStandardService = serviceName !== service.uuid;
  const displayTitle = isStandardService
    ? serviceName
    : `Service (${service.uuid})`;

  return (
    <ThemedView style={styles.container}>
      <Collapsible title={displayTitle}>
        <ThemedView style={styles.content}>
          <ThemedText style={styles.uuid}>UUID: {service.uuid}</ThemedText>
          <ThemedView style={styles.characteristics}>
            <ThemedText
              type="defaultSemiBold"
              style={styles.characteristicsTitle}
            >
              Characteristics ({service.characteristics.length})
            </ThemedText>
            {service.characteristics.map((characteristic) => (
              <CharacteristicItem
                key={characteristic.uuid}
                characteristic={characteristic}
                serviceUUID={service.uuid}
              />
            ))}
          </ThemedView>
        </ThemedView>
      </Collapsible>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  content: {
    paddingTop: 8,
  },
  uuid: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 12,
  },
  characteristics: {
    gap: 8,
  },
  characteristicsTitle: {
    marginBottom: 4,
  },
});
