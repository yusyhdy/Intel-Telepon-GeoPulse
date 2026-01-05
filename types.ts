
export interface PhoneReport {
  isValid: boolean;
  phoneNumber: string;
  country: string;
  region: string;
  carrier: string;
  timeZone: string;
  latitude: number;
  longitude: number;
  riskScore: number;
  technicalDetails: {
    prefix: string;
    lineType: 'Mobile' | 'Fixed Line' | 'VOIP' | 'Unknown';
    connectionType: string;
  };
  localInsights: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}
