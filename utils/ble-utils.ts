import { STANDARD_CHARACTERISTICS, STANDARD_SERVICES } from "@/constants/ble";

export function formatRSSI(rssi: number): string {
  if (rssi >= -50) {
    return "Excellent";
  } else if (rssi >= -60) {
    return "Good";
  } else if (rssi >= -70) {
    return "Fair";
  } else {
    return "Weak";
  }
}

export function getServiceName(uuid: string): string {
  const shortUUID = extractShortUUID(uuid);
  return STANDARD_SERVICES[shortUUID] || uuid;
}

export function getCharacteristicName(uuid: string): string {
  const shortUUID = extractShortUUID(uuid);
  return STANDARD_CHARACTERISTICS[shortUUID] || uuid;
}

function extractShortUUID(uuid: string): string {
  const match = uuid.match(/^0000([0-9a-f]{4})-0000-1000-8000-00805f9b34fb$/i);
  return match ? match[1].toLowerCase() : uuid.toLowerCase();
}
