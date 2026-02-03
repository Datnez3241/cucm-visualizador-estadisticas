import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon } from 'lucide-react';
import { DeviceRecord } from '../types/cdr';
import { exportToCSV, exportToExcel } from '../utils/exportUtils';

interface CDRTableProps {
  records: DeviceRecord[];
  onRowClick: (record: DeviceRecord) => void;
  onUpdateRecord: (record: DeviceRecord) => void;
}

export const CDRTable: React.FC<CDRTableProps> = ({
  records,
  onRowClick,
  onUpdateRecord
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const totalPages = Math.ceil(records.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentRecords = records.slice(startIndex, endIndex);

  return <div className="bg-white rounded-lg shadow">
    <div className="p-6 border-b border-gray-200 flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Device Records</h3>
        <p className="text-sm text-gray-600 mt-1">
          Showing {startIndex + 1} to {Math.min(endIndex, records.length)} of{' '}
          {records.length} records
        </p>
      </div>
      <div className="flex gap-2">
        {/* Casting to any to avoid strict type checks on export utils for now */}
        <button onClick={() => exportToCSV(records as any)} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
          <DownloadIcon className="w-4 h-4" />
          Export CSV
        </button>
        <button onClick={() => exportToExcel(records as any)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <DownloadIcon className="w-4 h-4" />
          Export Excel
        </button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Device Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Description
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Model
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Extension
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              IP Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Last Active
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {currentRecords.map((record, index) => <tr key={index} className="hover:bg-gray-50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap text-sm">
              <select
                value={record.status}
                onChange={(e) => onUpdateRecord({ ...record, status: e.target.value })}
                className={`px-2 py-1 text-xs leading-5 font-semibold rounded-full border-none focus:ring-0 cursor-pointer ${record.status === 'Registered' ? 'bg-green-100 text-green-800' :
                  record.status === 'Unregistered' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                  }`}
                onClick={(e) => e.stopPropagation()}
              >
                <option value="Registered" className="bg-white text-gray-800">Registered</option>
                <option value="Unregistered" className="bg-white text-gray-800">Unregistered</option>
                <option value="None" className="bg-white text-gray-800">None</option>
                <option value="Unknown" className="bg-white text-gray-800">Unknown</option>
              </select>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium cursor-pointer" onClick={() => onRowClick(record)}>
              {record.deviceName}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 cursor-pointer" onClick={() => onRowClick(record)}>
              {record.description}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 cursor-pointer" onClick={() => onRowClick(record)}>
              {record.model}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 cursor-pointer" onClick={() => onRowClick(record)}>
              {record.extension}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 cursor-pointer" onClick={() => onRowClick(record)}>
              {record.ipAddress}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 cursor-pointer" onClick={() => onRowClick(record)}>
              {record.lastActive}
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <div className="p-6 border-t border-gray-200 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-600">Rows per page:</label>
        <select value={pageSize} onChange={e => {
          setPageSize(Number(e.target.value));
          setCurrentPage(1);
        }} className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <span className="text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </span>
        <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>;
};