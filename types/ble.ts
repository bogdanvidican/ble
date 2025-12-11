export interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number;
}

export interface BLEService {
  uuid: string;
  characteristics: BLECharacteristic[];
}

export interface BLECharacteristic {
  uuid: string;
  properties: {
    Read?: boolean;
    Write?: boolean;
    Notify?: boolean;
    Indicate?: boolean;
    WriteWithoutResponse?: boolean;
  };
  value?: number[];
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
export type ScanState = 'idle' | 'scanning' | 'stopped';
