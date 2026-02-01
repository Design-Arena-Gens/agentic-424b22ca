'use client';

import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  highlight?: boolean;
}

export default function StatsCard({ title, value, icon: Icon, color, highlight }: StatsCardProps) {
  return (
    <div
      className={`p-6 rounded-lg shadow-md ${
        highlight ? 'border-2 border-red-500 bg-red-50' : 'bg-white'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
          <Icon size={32} className={color} />
        </div>
      </div>
    </div>
  );
}
