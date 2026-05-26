import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  ReferenceArea
} from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';

const ComfortChart = ({ data, optimalLimit = 0.5, acceptableLimit = 1.0 }) => {
  const { t } = useLanguage();
  // Y-axis limits dynamically adjusting based on data and acceptableLimit
  const yDomain = useMemo(() => {
    if (!data || data.length === 0) return [-1.5, 1.5];
    const maxL = Math.max(...data.map(d => d.load));
    const minL = Math.min(...data.map(d => d.load));
    return [Math.min(minL - 0.2, -acceptableLimit - 0.2), Math.max(maxL + 0.2, acceptableLimit + 0.2)];
  }, [data, acceptableLimit]);

  const xDomain = useMemo(() => {
    if (!data || data.length < 2) return ['dataMin', 'dataMax'];
    const minTime = data[0].time;
    const maxTime = data[data.length - 1].time;
    const buffer = (maxTime - minTime) * 0.15; // 15% empty space on the right
    return [minTime, maxTime + buffer];
  }, [data]);

  const renderCustomDot = (props) => {
    const { cx, cy, index } = props;
    if (index === data.length - 1) {
      return (
        <circle 
          key={`dot-${index}`} 
          cx={cx} 
          cy={cy} 
          r={7} 
          fill="#0f172a" 
          stroke="#fff" 
          strokeWidth={2.5} 
        />
      );
    }
    return null;
  };

  return (
    <div className="w-[calc(100%+2rem)] -mx-4 mb-8 mt-4">
      <div className="h-48 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 20 }}>
            <XAxis 
              dataKey="time"
              type="number"
              domain={xDomain}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => {
                const d = new Date(val);
                return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
              }}
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
              minTickGap={40}
              dy={15}
            />
            <YAxis 
              domain={yDomain} 
              hide={true}
            />
            {/* Acceptable Zone (Outer) */}
            <ReferenceArea y1={-acceptableLimit} y2={acceptableLimit} fill="#34d399" fillOpacity={0.8} />
            {/* Optimal Zone (Inner) */}
            <ReferenceArea y1={-optimalLimit} y2={optimalLimit} fill="#10b981" fillOpacity={1.0} />
            
            {/* Dynamic Curve */}
            <Line
              type="monotone"
              dataKey="load"
              stroke="#0f172a"
              strokeWidth={3.5}
              dot={renderCustomDot}
              activeDot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ComfortChart;
