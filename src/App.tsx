import { useMemo, useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Filters } from './components/Filters';
import { CDRTable } from './components/CDRTable';
import { CDRDetailPanel } from './components/CDRDetailPanel';
import { CDRDashboard } from './components/CDRDashboard';
import { DeviceRecord, FilterState } from './types/cdr';
import { parseFile } from './utils/fileParser';
import { SmartphoneIcon } from 'lucide-react';

export function App() {
  const [records, setRecords] = useState<DeviceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DeviceRecord | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: '',
    model: '',
    protocol: ''
  });

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    try {
      const data = await parseFile(file);
      setRecords(data);
    } catch (error) {
      console.error('Error parsing file:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`Error parsing file: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch = Object.values(record).some(value =>
          String(value || '').toLowerCase().includes(searchLower)
        );
        if (!matchesSearch) return false;
      }

      // Status filter
      if (filters.status) {
        if ((record.status || '').toLowerCase() !== filters.status.toLowerCase()) return false;
      }

      // Model filter
      if (filters.model) {
        if (!(record.model || '').toLowerCase().includes(filters.model.toLowerCase())) return false;
      }

      // Protocol filter
      if (filters.protocol) {
        if (!(record.deviceProtocol || '').toLowerCase().includes(filters.protocol.toLowerCase())) return false;
      }

      return true;
    });
  }, [records, filters]);


  const handleUpdateRecord = (updatedRecord: DeviceRecord) => {
    setRecords(prevRecords =>
      prevRecords.map(record =>
        record === selectedRecord ||
          (record.deviceName === updatedRecord.deviceName && record.extension === updatedRecord.extension)
          ? updatedRecord
          : record
      )
    );
  };

  return <div className="min-h-screen bg-gray-100 w-full">
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <SmartphoneIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">CUCM Device Analyzer</h1>
            <p className="text-sm text-gray-500">
              Análisis de dispositivos telefónicos
            </p>
          </div>
        </div>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {records.length === 0 ? <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} /> : <>
        <CDRDashboard records={filteredRecords} />
        <Filters filters={filters} onFilterChange={setFilters} />

        <div className="mb-4 text-sm text-gray-500 font-medium">
          Dispositivos ({filteredRecords.length.toLocaleString()} encontrados)
        </div>

        <CDRTable records={filteredRecords} onRowClick={setSelectedRecord} onUpdateRecord={handleUpdateRecord} />
      </>}
    </main>
    <CDRDetailPanel record={selectedRecord} onClose={() => setSelectedRecord(null)} />
  </div>;
}