import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import { fetchAllBreaches } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function AnalyticsDashboard() {
  const [breaches, setBreaches] = useState([]);

  useEffect(() => {
    fetchAllBreaches().then(setBreaches).catch(() => {});
  }, []);

  const breachTimelineData = {
    labels: ['2012', '2014', '2016', '2019', '2021', '2023', '2024'],
    datasets: [
      {
        label: 'Exposures (Millions)',
        data: [68.6, 152.4, 164.6, 910.1, 450.0, 620.0, 780.0],
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.08)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#38bdf8',
      },
    ],
  };

  const dataTypeData = {
    labels: ['Passwords', 'Email Addresses', 'Usernames', 'Phone Numbers', 'IP Addresses'],
    datasets: [
      {
        data: [42, 38, 25, 18, 12],
        backgroundColor: ['#f43f5e', '#f59e0b', '#38bdf8', '#10b981', '#818cf8'],
        borderWidth: 1,
        borderColor: '#0b0e14',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 11 } },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#64748b', font: { family: 'JetBrains Mono' } } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#64748b', font: { family: 'JetBrains Mono' } } },
    },
  };

  const handleExportJSON = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ reportDate: new Date().toISOString(), breaches }, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `cypr_breach_data_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-5">
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-300">
            COMPROMISE VOLUME TIMELINE
          </span>
          <button
            onClick={handleExportJSON}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs px-3 py-1.5 rounded transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>
        <Line data={breachTimelineData} options={chartOptions} />
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
        <span className="text-xs font-mono font-semibold text-slate-300 block">
          COMPROMISED DATA TYPES DISTRIBUTION
        </span>
        <div className="max-w-[260px] mx-auto py-2">
          <Doughnut 
            data={dataTypeData} 
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: '#94a3b8', font: { family: 'JetBrains Mono', size: 10 } }
                }
              }
            }} 
          />
        </div>
      </div>

    </div>
  );
}
