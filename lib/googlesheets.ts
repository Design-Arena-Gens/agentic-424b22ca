import { FireExtinguisher } from '@/types';

export async function syncToGoogleSheets(extinguisher: FireExtinguisher) {
  // This is a placeholder for Google Sheets API integration
  // In production, you would use the Google Sheets API with proper authentication

  const sheetData = {
    'Serial Number': extinguisher.serial_number,
    'QR Code ID': extinguisher.qr_code_id,
    'Type': extinguisher.type,
    'Capacity': extinguisher.capacity,
    'Customer Name': extinguisher.customer_name,
    'Location': `${extinguisher.site_name} - ${extinguisher.building_name} - Floor ${extinguisher.floor}`,
    'Status': extinguisher.status,
    'Last Inspection Date': extinguisher.last_inspection_date || '',
    'Next Due Date': extinguisher.next_inspection_date || '',
    'Remarks': extinguisher.remarks || '',
    'Scanned By': extinguisher.scanned_by || '',
    'Timestamp': extinguisher.scan_datetime || '',
    'GPS Location': extinguisher.gps_latitude && extinguisher.gps_longitude
      ? `${extinguisher.gps_latitude},${extinguisher.gps_longitude}`
      : '',
  };

  console.log('Would sync to Google Sheets:', sheetData);

  // TODO: Implement actual Google Sheets API call
  // const response = await fetch('/api/sheets/sync', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(sheetData),
  // });

  return sheetData;
}

export async function exportToCSV(extinguishers: FireExtinguisher[]): Promise<string> {
  const headers = [
    'Serial Number',
    'QR Code ID',
    'Type',
    'Capacity',
    'Customer Name',
    'Site Name',
    'Building Name',
    'Floor',
    'Location Description',
    'Status',
    'Last Inspection Date',
    'Next Inspection Date',
    'Refill Due Date',
    'Scanned By',
    'Timestamp',
    'GPS Location',
    'Remarks',
  ];

  const rows = extinguishers.map(ext => [
    ext.serial_number,
    ext.qr_code_id,
    ext.type,
    ext.capacity,
    ext.customer_name,
    ext.site_name,
    ext.building_name,
    ext.floor,
    ext.location_description,
    ext.status,
    ext.last_inspection_date || '',
    ext.next_inspection_date || '',
    ext.refill_due_date || '',
    ext.scanned_by || '',
    ext.scan_datetime || '',
    ext.gps_latitude && ext.gps_longitude ? `${ext.gps_latitude},${ext.gps_longitude}` : '',
    ext.remarks || '',
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  return csv;
}
