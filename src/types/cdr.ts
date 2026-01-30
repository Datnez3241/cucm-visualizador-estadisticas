export interface DeviceRecord {
  deviceName: string;
  description: string;
  extension: string;
  deviceProtocol: string;
  status: string;
  lastRegistered: string;
  lastActive: string;
  unifiedCM: string;
  ipAddress: string;
  model: string;
}

export interface FilterState {
  search: string;
  status: string;
  model: string;
  protocol: string;
}