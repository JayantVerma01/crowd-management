export type Severity = "high" | "medium" | "low";

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: Severity;
}

export interface Site {
  siteId: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
  zones: Zone[];
}

export interface RangeBody {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallRes {
  footfall: number;
}

export interface DwellRes {
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface OccupancyRes {
  timezone: string;
  buckets: OccupancyBucket[];
}

export interface DemographicBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DemographicsRes {
  timezone: string;
  buckets: DemographicBucket[];
}

export interface EntryRecord {
  personId: string;
  personName: string;
  gender?: "male" | "female" | string;
  zoneId: string;
  zoneName: string;
  severity: Severity;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface EntryExitRes {
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryRecord[];
}

export type AlertDirection = "entry" | "exit" | "zone-entry" | "zone-exit";

export interface AlertEvent {
  ts: number;
  eventId: string;
  direction: AlertDirection;
  personName?: string;
  severity: Severity;
  zoneName: string;
  zoneId: string;
  siteName: string;
  siteId: string;
  personId?: string;
}

export interface LiveOccupancy {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
  genderCount: { male: number; female: number };
}
