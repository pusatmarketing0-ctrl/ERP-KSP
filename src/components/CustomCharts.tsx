import React, { useState } from 'react';

// Formatter to IDR Currency
export const formatIDR = (num: number): string => {
  return 'Rp ' + num.toLocaleString('id-ID');
};

// Simplified format for charts (e.g. 15.000.000 -> 15jt)
export const formatChartValue = (num: number): string => {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1) + ' M';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(0) + ' jt';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(0) + ' rb';
  }
  return num.toString();
};

interface ChartDataPoint {
  label: string;
  value: number;
  value2?: number; // Optional second line/bar
}

interface ChartProps {
  data: ChartDataPoint[];
  color?: string;
  color2?: string;
  title1?: string;
  title2?: string;
}

export const LineChart: React.FC<ChartProps> = ({ data, color = '#16A34A', color2 = '#3B82F6', title1 = 'Kas', title2 }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) return <div className="text-gray-400 text-center py-8">Tidak ada data untuk grafik</div>;

  const width = 500;
  const height = 200;
  const padding = 40;

  const maxVal = Math.max(...data.map(d => Math.max(d.value, d.value2 || 0))) * 1.15 || 1000;
  const minVal = 0;

  const points1 = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((d.value - minVal) / (maxVal - minVal)) * (height - padding * 2);
    return { x, y, value: d.value, label: d.label };
  });

  const points2 = title2 ? data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - (((d.value2 || 0) - minVal) / (maxVal - minVal)) * (height - padding * 2);
    return { x, y, value: d.value2 || 0, label: d.label };
  }) : [];

  const pathD1 = points1.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  const pathD2 = points2.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');

  return (
    <div className="w-full">
      <div className="flex gap-4 mb-2 text-xs font-medium justify-end">
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
          <span className="text-gray-600">{title1}</span>
        </div>
        {title2 && (
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color2 }}></span>
            <span className="text-gray-600">{title2}</span>
          </div>
        )}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => {
            const y = padding + p * (height - padding * 2);
            const val = maxVal - p * (maxVal - minVal);
            return (
              <g key={idx} className="opacity-20">
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="3 3" />
                <text x={padding - 8} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-500 font-mono">
                  {formatChartValue(val)}
                </text>
              </g>
            );
          })}

          {/* X axis labels */}
          {data.map((d, i) => {
            const x = padding + (i / (data.length - 1)) * (width - padding * 2);
            return (
              <text key={i} x={x} y={height - 12} textAnchor="middle" className="text-[9px] fill-gray-500 font-sans font-medium">
                {d.label}
              </text>
            );
          })}

          {/* Draw lines */}
          {title2 && (
            <path d={pathD2} fill="none" stroke={color2} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          )}
          <path d={pathD1} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Interaction points */}
          {points1.map((p, i) => (
            <g key={`p1-${i}`} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
              <circle cx={p.x} cy={p.y} r={hoveredIndex === i ? 6 : 4} fill={color} stroke="#FFFFFF" strokeWidth="2" className="cursor-pointer transition-all duration-200" />
            </g>
          ))}

          {points2.map((p, i) => (
            <g key={`p2-${i}`} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
              <circle cx={p.x} cy={p.y} r={hoveredIndex === i ? 6 : 4} fill={color2} stroke="#FFFFFF" strokeWidth="2" className="cursor-pointer transition-all duration-200" />
            </g>
          ))}
        </svg>

        {/* Dynamic Tooltip */}
        {hoveredIndex !== null && (
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white rounded px-3 py-1.5 text-xs shadow-lg flex flex-col gap-0.5 border border-gray-700 z-10 pointer-events-none">
            <span className="font-semibold text-[11px] border-b border-gray-700 pb-0.5 mb-0.5 text-gray-300">
              {data[hoveredIndex].label}
            </span>
            <div className="flex gap-4">
              <span className="text-emerald-400 font-medium">
                {title1}: {formatIDR(data[hoveredIndex].value)}
              </span>
              {title2 && (
                <span className="text-blue-400 font-medium">
                  {title2}: {formatIDR(data[hoveredIndex].value2 || 0)}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const BarChart: React.FC<ChartProps> = ({ data, color = '#16A34A', title1 = 'Simpanan' }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) return <div className="text-gray-400 text-center py-8">Tidak ada data untuk grafik</div>;

  const width = 500;
  const height = 200;
  const padding = 40;

  const maxVal = Math.max(...data.map(d => d.value)) * 1.15 || 1000;
  const minVal = 0;

  const barWidth = Math.max(10, ((width - padding * 2) / data.length) * 0.6);
  const barGap = ((width - padding * 2) / data.length) * 0.4;

  return (
    <div className="w-full">
      <div className="flex gap-4 mb-2 text-xs font-medium justify-end">
        <div className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
          <span className="text-gray-600">{title1}</span>
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => {
            const y = padding + p * (height - padding * 2);
            const val = maxVal - p * (maxVal - minVal);
            return (
              <g key={idx} className="opacity-20">
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="3 3" />
                <text x={padding - 8} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-500 font-mono">
                  {formatChartValue(val)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const x = padding + i * (barWidth + barGap) + barGap / 2;
            const barHeight = ((d.value - minVal) / (maxVal - minVal)) * (height - padding * 2);
            const y = height - padding - barHeight;

            return (
              <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                <rect x={x} y={y} width={barWidth} height={barHeight} fill={hoveredIndex === i ? '#15803D' : color} rx="3" className="cursor-pointer transition-all duration-200" />
                <text x={x + barWidth / 2} y={height - 12} textAnchor="middle" className="text-[9px] fill-gray-500 font-sans font-medium">
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Dynamic Tooltip */}
        {hoveredIndex !== null && (
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white rounded px-3 py-1.5 text-xs shadow-lg flex flex-col gap-0.5 border border-gray-700 z-10 pointer-events-none">
            <span className="font-semibold text-[11px] border-b border-gray-700 pb-0.5 mb-0.5 text-gray-300">
              {data[hoveredIndex].label}
            </span>
            <span className="text-emerald-400 font-medium">
              {title1}: {formatIDR(data[hoveredIndex].value)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const DonutChart: React.FC<{ data: { label: string; value: number; color: string }[] }> = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return <div className="text-gray-400 text-center py-8">Tidak ada data</div>;

  let currentAngle = 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-around gap-4 py-2">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E5E7EB" strokeWidth="3" />
          {data.map((d, idx) => {
            const percentage = (d.value / total) * 100;
            const strokeDasharray = `${percentage} ${100 - percentage}`;
            const strokeDashoffset = 100 - currentAngle;
            currentAngle += percentage;

            return (
              <circle key={idx} cx="18" cy="18" r="15.915" fill="none" stroke={d.color} strokeWidth="3.2" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} className="transition-all duration-500" />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">Total</span>
          <span className="text-xs font-bold text-gray-800">{formatChartValue(total)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 text-xs">
        {data.map((d, idx) => {
          const percent = ((d.value / total) * 100).toFixed(1);
          return (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }}></span>
              <span className="text-gray-600 font-medium">{d.label}</span>
              <span className="text-gray-400">({percent}%)</span>
              <span className="ml-auto font-bold text-gray-700">{formatIDR(d.value)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
