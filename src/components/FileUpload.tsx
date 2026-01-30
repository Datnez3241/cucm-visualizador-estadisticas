import React, { useRef } from 'react';
import { UploadIcon } from 'lucide-react';
interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}
export const FileUpload: React.FC<FileUploadProps> = ({
  onFileUpload,
  isLoading
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (
      file.type === 'text/csv' ||
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.type === 'application/vnd.ms-excel' ||
      file.name.endsWith('.csv') ||
      file.name.endsWith('.xlsx') ||
      file.name.endsWith('.xls')
    )) {
      onFileUpload(file);
    }
  };
  return <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()} onDragOver={handleDragOver} onDrop={handleDrop}>
    <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} className="hidden" />
    {isLoading ? <div className="flex flex-col items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      <p className="mt-4 text-gray-600">Processing file...</p>
    </div> : <div className="flex flex-col items-center">
      <UploadIcon className="w-12 h-12 text-gray-400 mb-4" />
      <p className="text-lg font-semibold text-gray-700 mb-2">
        Upload CDR File
      </p>
      <p className="text-sm text-gray-500">
        Click to browse or drag and drop your CSV or Excel file here
      </p>
    </div>}
  </div>;
};