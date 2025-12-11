export const SCAN_DURATION = 10;
export const CONNECTION_TIMEOUT = 10000;
export const SCAN_OPTIONS = {
  serviceUUIDs: [] as string[],
  seconds: 10,
  allowDuplicates: false,
};

export const STANDARD_SERVICES: Record<string, string> = {
  "1800": "Generic Access",
  "1801": "Generic Attribute",
  "180a": "Device Information",
  "180d": "Heart Rate",
  "180f": "Battery Service",
  "1810": "Blood Pressure",
  "1812": "Human Interface Device",
};

export const STANDARD_CHARACTERISTICS: Record<string, string> = {
  "2a00": "Device Name",
  "2a01": "Appearance",
  "2a04": "Peripheral Preferred Connection Parameters",
  "2a19": "Battery Level",
  "2a29": "Manufacturer Name String",
  "2a24": "Model Number String",
  "2a25": "Serial Number String",
  "2a26": "Firmware Revision String",
  "2a27": "Hardware Revision String",
  "2a28": "Software Revision String",
  "2a37": "Heart Rate Measurement",
};
