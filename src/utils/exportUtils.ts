import { DeviceRecord } from '../types/cdr';
import * as XLSX from 'xlsx';

export const exportToCSV = (data: DeviceRecord[], filename = 'device_export.csv') => {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvContent = [headers.join(','), ...data.map(row => headers.map(header => {
    const value = row[header as keyof DeviceRecord];
    return `"${value}"`;
  }).join(','))].join('\n');
  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;'
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

export const exportToExcel = (data: DeviceRecord[], filename = 'device_export.xlsx') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Device Records');
  XLSX.writeFile(workbook, filename);
};