import * as XLSX from 'xlsx';
import type { DowntimeRecord, Truck, DowntimeCategory } from '@/types';

export function exportToExcel(
  records: DowntimeRecord[],
  trucks: Truck[],
  categories: DowntimeCategory[]
) {
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // 1. Summary Sheet
  const summaryData = [
    ['KTG Downtime Tracker - Export'],
    ['Generated:', new Date().toLocaleString()],
    [],
    ['Summary Statistics'],
    ['Total Trucks', String(trucks.length)],
    ['Total Records', String(records.length)],
    ['Total Downtime Hours', records.reduce((sum, r) => sum + r.duration, 0).toFixed(1)],
    ['Average KTG', (trucks.reduce((sum, t) => sum + t.ktg, 0) / trucks.length).toFixed(2) + '%'],
    [],
    ['Trucks by Status'],
    ['Available', String(trucks.filter(t => t.status === 'Available').length)],
    ['In Maintenance', String(trucks.filter(t => t.status === 'In Maintenance').length)],
    ['Out of Service', String(trucks.filter(t => t.status === 'Out of Service').length)],
    ['Maintenance History', String(trucks.filter(t => t.status === 'Maintenance History').length)],
    ['Frequent Issues', String(trucks.filter(t => t.status === 'Frequent Issues').length)],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

  // 2. Downtime Records Sheet
  const recordsData = [
    ['ID', 'Month', 'Date', 'Truck', 'Category', 'Description', 'Start Time', 'End Time', 'Duration (hrs)', 'Status', 'Notes']
  ];
  
  records.forEach(record => {
    recordsData.push([
      String(record.id),
      record.month,
      record.date,
      record.truck,
      record.category,
      record.description,
      record.startTime,
      record.endTime,
      String(record.duration),
      record.status,
      record.notes
    ]);
  });
  
  // Add totals row
  recordsData.push([
    '', '', '', '', '', '', '', 'TOTAL:',
    String(records.reduce((sum, r) => sum + r.duration, 0)),
    '',
    ''
  ]);
  
  const recordsWs = XLSX.utils.aoa_to_sheet(recordsData);
  XLSX.utils.book_append_sheet(wb, recordsWs, 'Downtime Records');

  // 3. Trucks Sheet
  const trucksData = [
    ['Truck Number', 'VIN', 'Status', 'Total Downtime (hrs)', 'KTG (%)']
  ];
  
  trucks.forEach(truck => {
    trucksData.push([
      truck.number,
      truck.vin,
      truck.status,
      String(truck.totalDowntime),
      String(truck.ktg)
    ]);
  });
  
  const trucksWs = XLSX.utils.aoa_to_sheet(trucksData);
  XLSX.utils.book_append_sheet(wb, trucksWs, 'Trucks');

  // 4. Categories Sheet
  const categoriesData = [
    ['Category Name', 'Description']
  ];
  
  categories.forEach(cat => {
    categoriesData.push([
      cat.name,
      cat.description
    ]);
  });
  
  const categoriesWs = XLSX.utils.aoa_to_sheet(categoriesData);
  XLSX.utils.book_append_sheet(wb, categoriesWs, 'Categories');

  // 5. Monthly Summary Sheet
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  
  const monthlyData = [
    ['Month', 'Total Records', 'Total Downtime (hrs)', 'Avg Downtime per Record']
  ];
  
  months.forEach(month => {
    const monthRecords = records.filter(r => r.month === month);
    const monthHours = monthRecords.reduce((sum, r) => sum + r.duration, 0);
    monthlyData.push([
      month,
      String(monthRecords.length),
      monthHours.toFixed(1),
      monthRecords.length > 0 ? (monthHours / monthRecords.length).toFixed(1) : '0'
    ]);
  });
  
  const monthlyWs = XLSX.utils.aoa_to_sheet(monthlyData);
  XLSX.utils.book_append_sheet(wb, monthlyWs, 'Monthly Summary');

  // 6. Category Analysis Sheet
  const categoryAnalysis: Record<string, { count: number; hours: number }> = {};
  
  records.forEach(record => {
    if (!categoryAnalysis[record.category]) {
      categoryAnalysis[record.category] = { count: 0, hours: 0 };
    }
    categoryAnalysis[record.category].count++;
    categoryAnalysis[record.category].hours += record.duration;
  });
  
  const categoryAnalysisData = [
    ['Category', 'Record Count', 'Total Hours', 'Avg Hours per Incident']
  ];
  
  Object.entries(categoryAnalysis)
    .sort((a, b) => b[1].hours - a[1].hours)
    .forEach(([category, data]) => {
      categoryAnalysisData.push([
        category,
        String(data.count),
        data.hours.toFixed(1),
        (data.hours / data.count).toFixed(1)
      ]);
    });
  
  const categoryWs = XLSX.utils.aoa_to_sheet(categoryAnalysisData);
  XLSX.utils.book_append_sheet(wb, categoryWs, 'Category Analysis');

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `KTG_Downtime_Tracker_${timestamp}.xlsx`;

  // Save file
  XLSX.writeFile(wb, filename);
}
