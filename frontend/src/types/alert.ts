export enum Severity {
  Critical = 0,
  Warning = 1,
  Info = 2,
}

export interface Alert {
  id: string;
  assetName: string;
  severity: Severity;
  message: string;
  detectedAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  acknowledgedBy: string | null;
}

export interface AlertFilters {
  severity?: string;
  assetName?: string;
}
