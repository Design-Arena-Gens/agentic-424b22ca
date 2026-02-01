export type UserRole = 'admin' | 'technician';

export type ExtinguisherType = 'ABC' | 'CO2' | 'Water' | 'Foam' | 'DCP';

export type ExtinguisherStatus = 'OK' | 'Needs Refill' | 'Expired' | 'Damaged';

export type InspectionResult = 'Pass' | 'Fail';

export interface User {
  id: string;
  email: string;
  mobile?: string;
  name: string;
  role: UserRole;
  created_at: string;
}

export interface FireExtinguisher {
  serial_number: string; // primary key
  qr_code_id: string;
  type: ExtinguisherType;
  capacity: string;
  manufacturing_year: number;
  expiry_year: number;

  customer_name: string;
  site_name: string;
  building_name: string;
  floor: string;
  location_description: string;
  gps_latitude?: number;
  gps_longitude?: number;

  installation_date?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
  refill_due_date?: string;
  status: ExtinguisherStatus;
  inspection_result?: InspectionResult;

  scanned_by?: string;
  scan_datetime?: string;
  remarks?: string;
  photo_url?: string;

  created_at: string;
  updated_at: string;
}

export interface InspectionLog {
  id: string;
  serial_number: string;
  user_id: string;
  user_name: string;
  inspection_date: string;
  inspection_result: InspectionResult;
  status: ExtinguisherStatus;
  remarks?: string;
  photo_url?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  created_at: string;
}

export interface DashboardStats {
  total: number;
  due_inspection: number;
  due_refill: number;
  expired: number;
  by_status: Record<ExtinguisherStatus, number>;
  by_customer: Record<string, number>;
}
