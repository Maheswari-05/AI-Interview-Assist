import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface RadarMetricsProps {
  metrics: {
    technicalAccuracy: number;
    communication: number;
    confidence: number;
    completeness: number;
    problemSolving: number;
    bestPractices: number;
  };
}

export const RadarMetrics: React.FC<RadarMetricsProps> = ({ metrics }) => {
  const data = [
    { subject: 'Technical Accuracy', value: metrics.technicalAccuracy, fullMark: 100 },
    { subject: 'Communication', value: metrics.communication, fullMark: 100 },
    { subject: 'Confidence', value: metrics.confidence, fullMark: 100 },
    { subject: 'Completeness', value: metrics.completeness, fullMark: 100 },
    { subject: 'Problem Solving', value: metrics.problemSolving, fullMark: 100 },
    { subject: 'Best Practices', value: metrics.bestPractices, fullMark: 100 },
  ];

  return (
    <div className="w-full h-72 sm:h-80" id="radar-metrics-chart">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="subject" stroke="#64748b" tick={{ fill: '#334155', fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
          <Radar
            name="Score Metrics"
            dataKey="value"
            stroke="#aa1c41"
            fill="#aa1c41"
            fillOpacity={0.25}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '12px',
              color: '#0f172a',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

