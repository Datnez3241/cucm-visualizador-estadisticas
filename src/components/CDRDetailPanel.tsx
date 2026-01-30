import React from 'react';
import { XIcon, MonitorIcon, ServerIcon, HashIcon, ActivityIcon } from 'lucide-react';
import { DeviceRecord } from '../types/cdr';

interface CDRDetailPanelProps {
  record: DeviceRecord | null;
  onClose: () => void;
}

export const CDRDetailPanel: React.FC<CDRDetailPanelProps> = ({
  record,
  onClose
}) => {
  if (!record) return null;

  const DetailSection = ({
    title,
    icon: Icon,
    children
  }: any) => <div className="mb-6">
      <div className="flex items-center mb-3">
        <Icon className="w-5 h-5 text-blue-600 mr-2" />
        <h4 className="text-lg font-semibold text-gray-800">{title}</h4>
      </div>
      <div className="bg-gray-50 rounded-lg p-4 space-y-2">{children}</div>
    </div>;

  const DetailRow = ({
    label,
    value
  }: {
    label: string;
    value: string;
  }) => <div className="flex justify-between py-1">
      <span className="text-sm text-gray-600">{label}:</span>
      <span className="text-sm font-medium text-gray-900">
        {value || 'N/A'}
      </span>
    </div>;

  return <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
    <div className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">
          Device Details
        </h3>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <XIcon className="w-6 h-6 text-gray-600" />
        </button>
      </div>
      <div className="p-6">
        <DetailSection title="Device Identity" icon={MonitorIcon}>
          <DetailRow label="Device Name" value={record.deviceName} />
          <DetailRow label="Description" value={record.description} />
          <DetailRow label="Model" value={record.model} />
          <DetailRow label="Extension" value={record.extension} />
        </DetailSection>

        <DetailSection title="Network" icon={ServerIcon}>
          <DetailRow label="IP Address" value={record.ipAddress} />
          <DetailRow label="Unified CM" value={record.unifiedCM} />
          <DetailRow label="Protocol" value={record.deviceProtocol} />
        </DetailSection>

        <DetailSection title="Status" icon={ActivityIcon}>
          <DetailRow label="Status" value={record.status} />
          <DetailRow label="Last Active" value={record.lastActive} />
          <DetailRow label="Last Registered" value={record.lastRegistered} />
        </DetailSection>
      </div>
    </div>
  </div>;
};