import { supabase } from './supabase';
import { FireExtinguisher, InspectionLog, DashboardStats } from '@/types';

export async function getExtinguisher(serialNumber: string): Promise<FireExtinguisher | null> {
  const { data, error } = await supabase
    .from('fire_extinguishers')
    .select('*')
    .eq('serial_number', serialNumber)
    .single();

  if (error) return null;
  return data as FireExtinguisher;
}

export async function createExtinguisher(extinguisher: Partial<FireExtinguisher>): Promise<FireExtinguisher> {
  const { data, error } = await supabase
    .from('fire_extinguishers')
    .insert([extinguisher])
    .select()
    .single();

  if (error) throw error;
  return data as FireExtinguisher;
}

export async function updateExtinguisher(serialNumber: string, updates: Partial<FireExtinguisher>): Promise<FireExtinguisher> {
  const { data, error } = await supabase
    .from('fire_extinguishers')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('serial_number', serialNumber)
    .select()
    .single();

  if (error) throw error;
  return data as FireExtinguisher;
}

export async function getAllExtinguishers(filters?: {
  customer?: string;
  status?: string;
  location?: string;
}): Promise<FireExtinguisher[]> {
  let query = supabase.from('fire_extinguishers').select('*');

  if (filters?.customer) {
    query = query.eq('customer_name', filters.customer);
  }
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.location) {
    query = query.ilike('site_name', `%${filters.location}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as FireExtinguisher[];
}

export async function createInspectionLog(log: Partial<InspectionLog>): Promise<InspectionLog> {
  const { data, error } = await supabase
    .from('inspection_logs')
    .insert([log])
    .select()
    .single();

  if (error) throw error;
  return data as InspectionLog;
}

export async function getInspectionLogs(serialNumber: string): Promise<InspectionLog[]> {
  const { data, error } = await supabase
    .from('inspection_logs')
    .select('*')
    .eq('serial_number', serialNumber)
    .order('inspection_date', { ascending: false });

  if (error) throw error;
  return data as InspectionLog[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data: extinguishers, error } = await supabase
    .from('fire_extinguishers')
    .select('*');

  if (error) throw error;

  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const stats: DashboardStats = {
    total: extinguishers.length,
    due_inspection: 0,
    due_refill: 0,
    expired: 0,
    by_status: {
      'OK': 0,
      'Needs Refill': 0,
      'Expired': 0,
      'Damaged': 0,
    },
    by_customer: {},
  };

  extinguishers.forEach((ext: any) => {
    // Count by status
    stats.by_status[ext.status as keyof typeof stats.by_status]++;

    // Count by customer
    stats.by_customer[ext.customer_name] = (stats.by_customer[ext.customer_name] || 0) + 1;

    // Check expiry
    if (ext.expiry_year <= now.getFullYear()) {
      stats.expired++;
    }

    // Check inspection due
    if (ext.next_inspection_date) {
      const nextDate = new Date(ext.next_inspection_date);
      if (nextDate <= thirtyDaysFromNow) {
        stats.due_inspection++;
      }
    }

    // Check refill due
    if (ext.refill_due_date) {
      const refillDate = new Date(ext.refill_due_date);
      if (refillDate <= thirtyDaysFromNow) {
        stats.due_refill++;
      }
    }
  });

  return stats;
}
