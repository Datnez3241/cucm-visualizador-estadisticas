import React from 'react';
import { SearchIcon, FilterIcon } from 'lucide-react';
import { FilterState } from '../types/cdr';

interface FiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export const Filters: React.FC<FiltersProps> = ({
  filters,
  onFilterChange
}) => {
  const handleChange = (field: keyof FilterState, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value
    });
  };

  return <div className="bg-white rounded-lg shadow p-6 mb-6">
    <div className="flex items-center mb-4">
      <FilterIcon className="w-5 h-5 text-gray-600 mr-2" />
      <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="col-span-full">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={filters.search} onChange={e => handleChange('search', e.target.value)} placeholder="Search device, description, IP..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <select value={filters.status} onChange={e => handleChange('status', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value="">All Statuses</option>
          <option value="Registered">Registered</option>
          <option value="Unregistered">Unregistered</option>
          <option value="None">None</option>
          <option value="Rejected">Rejected</option>
          <option value="PartiallyRegistered">Partially Registered</option>
          <option value="Unknown">Unknown</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Model
        </label>
        <input type="text" value={filters.model} onChange={e => handleChange('model', e.target.value)} placeholder="e.g. 7811" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Protocol
        </label>
        <input type="text" value={filters.protocol} onChange={e => handleChange('protocol', e.target.value)} placeholder="e.g. SIP" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
      </div>
    </div>
  </div>;
};