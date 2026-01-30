import React, { useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DeviceRecord } from '../types/cdr';
import { MonitorIcon, CheckCircleIcon, AlertTriangleIcon, XCircleIcon } from 'lucide-react';

interface CDRDashboardProps {
  records: DeviceRecord[];
}

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6'];

export const CDRDashboard: React.FC<CDRDashboardProps> = ({
  records
}) => {
  const stats = useMemo(() => {
    let registeredCount = 0;
    let notRegisteredWithIPCount = 0;
    let noActivityCount = 0; // No IP

    const modelCounts: { [key: string]: number } = {};

    records.forEach(record => {
      // 1. Status Logic
      const status = (record.status || '').toLowerCase();
      const isRegistered = status === 'registered';
      const isNone = status === 'none' || status === '';
      const hasIP = record.ipAddress && record.ipAddress.trim() !== '' && record.ipAddress.toLowerCase() !== 'unknown';

      if (isRegistered) {
        registeredCount++;
      } else if (isNone) {
        // "Sin Actividad" = Status "None" (regardless of IP)
        noActivityCount++;
      } else if (hasIP) {
        // "No Registrados" = Not registered, not "None", but has IP
        notRegisteredWithIPCount++;
      } else {
        // Fallback: other statuses without IP also go to "Sin Actividad"
        noActivityCount++;
      }

      // 2. Model Logic
      const model = record.model || 'Unknown';
      modelCounts[model] = (modelCounts[model] || 0) + 1;
    });

    const total = records.length;

    // Data for charts
    const top5Models = Object.entries(modelCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const top8Models = Object.entries(modelCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    return {
      total,
      registeredCount,
      notRegisteredWithIPCount,
      noActivityCount,
      top5Models,
      top8Models
    };
  }, [records]);

  // Percentage helpers
  const getPercent = (val: number) => stats.total > 0 ? ((val / stats.total) * 100).toFixed(1) + '%' : '0%';
  const getPercentVal = (val: number) => stats.total > 0 ? (val / stats.total) * 100 : 0;

  const StatCard = ({
    icon: Icon,
    title,
    value,
    subtitle,
    progress,
    colorClass,
    iconColorClass
  }: any) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${colorClass}`}>
          <Icon className={`w-6 h-6 ${iconColorClass}`} />
        </div>
      </div>

      {progress !== undefined && (
        <div className="mt-4">
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2">
            <div
              className={`h-1.5 rounded-full ${iconColorClass.replace('text-', 'bg-')}`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-400">{progress.toFixed(1)}% del total</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6 mb-8">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={MonitorIcon}
          title="Total Dispositivos"
          value={stats.total.toLocaleString()}
          subtitle="En la base de datos"
          colorClass="bg-blue-50"
          iconColorClass="text-blue-600"
        />
        <StatCard
          icon={CheckCircleIcon}
          title="Registrados"
          value={stats.registeredCount.toLocaleString()}
          progress={getPercentVal(stats.registeredCount)}
          colorClass="bg-green-50"
          iconColorClass="text-green-500"
        />
        <StatCard
          icon={AlertTriangleIcon}
          title="No Registrados"
          value={stats.notRegisteredWithIPCount.toLocaleString()}
          subtitle="Con IP asignada"
          progress={getPercentVal(stats.notRegisteredWithIPCount)}
          colorClass="bg-yellow-50"
          iconColorClass="text-yellow-500"
        />
        <StatCard
          icon={XCircleIcon}
          title="Sin Actividad"
          value={stats.noActivityCount.toLocaleString()}
          subtitle="Sin IP asignada"
          progress={getPercentVal(stats.noActivityCount)}
          colorClass="bg-gray-100"
          iconColorClass="text-gray-500"
        />
      </div>

      {/* Row 2: Distribution & Top 5 Models */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* State Distribution (Progress Bars) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
            Distribución de Estados
          </h3>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-gray-700">Registrados</span>
                <span className="text-gray-500">{stats.registeredCount} ({getPercent(stats.registeredCount)})</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div className="bg-green-500 h-4 rounded-full" style={{ width: getPercent(stats.registeredCount) }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-gray-700">No Registrados (con IP)</span>
                <span className="text-gray-500">{stats.notRegisteredWithIPCount} ({getPercent(stats.notRegisteredWithIPCount)})</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div className="bg-yellow-500 h-4 rounded-full" style={{ width: getPercent(stats.notRegisteredWithIPCount) }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-gray-700">Sin Actividad</span>
                <span className="text-gray-500">{stats.noActivityCount} ({getPercent(stats.noActivityCount)})</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4">
                <div className="bg-gray-400 h-4 rounded-full" style={{ width: getPercent(stats.noActivityCount) }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Top 5 Models (Horizontal Bar) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
            Top 5 Modelos Más Comunes
          </h3>
          <div className="space-y-4">
            {stats.top5Models.map((item, idx) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 truncate max-w-[70%]">{item.name}</span>
                  <span className="text-gray-500">{item.value} ({getPercent(item.value)})</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className="bg-blue-600 h-3 rounded-full" style={{ width: getPercent(item.value) }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Top 8 Donut */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Top 8 Modelos</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={stats.top8Models}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {stats.top8Models.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};