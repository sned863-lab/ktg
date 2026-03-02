// Types for KTG Downtime Tracker

export interface Truck {
  id: number;
  number: string;
  vin: string;
  status: 'Available' | 'In Maintenance' | 'Out of Service' | 'Maintenance History' | 'Frequent Issues';
  totalDowntime: number;
  ktg: number;
}

export interface DowntimeCategory {
  name: string;
  description: string;
}

export interface DowntimeRecord {
  id: number;
  month: string;
  date: string;
  truck: string;
  category: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number;
  status: 'Completed' | 'In Progress' | 'Pending';
  notes: string;
}

export interface Summary {
  totalTrucks: number;
  totalRecords: number;
  totalCategories: number;
  totalDowntimeHours: number;
  averageKTG: number;
  trucksWithIssues: number;
  trucksAvailable: number;
}

export interface Analytics {
  downtimeByCategory: { category: string; hours: number }[];
  downtimeByMonth: { month: string; hours: number }[];
  downtimeByTruck: { truck: string; hours: number }[];
  recordsByStatus: { status: string; count: number }[];
  categoryDistribution: { name: string; value: number }[];
}

export interface AppData {
  trucks: Truck[];
  categories: DowntimeCategory[];
  records: DowntimeRecord[];
  months: string[];
}
