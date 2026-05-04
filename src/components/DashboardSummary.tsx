/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Shift, UserSettings } from '../types';
import { calculateSummary } from '../lib/utils';
import { Clock, TrendingUp, CreditCard, Calendar } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';

interface Props {
  shifts: Shift[];
  settings: UserSettings;
}

export default function DashboardSummary({ shifts, settings }: Props) {
  const summary = calculateSummary(shifts, settings);

  // Prepare chart data for the current week
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start, end });

  const chartData = days.map(day => {
    const dayShifts = shifts.filter(s => isSameDay(new Date(s.date), day));
    const hours = dayShifts.reduce((acc, curr) => acc + (acc + 8), 0); // Placeholder for actual calc logic if needed per day
    // Actually using a simple sum for the chart
    let total = 0;
    dayShifts.forEach(s => {
       const startT = new Date(`2000-01-01T${s.startTime}`);
       let endT = new Date(`2000-01-01T${s.endTime}`);
       if (endT < startT) endT.setDate(endT.getDate() + 1);
       total += (endT.getTime() - startT.getTime()) / (1000 * 60 * 60) - (s.breakMinutes / 60);
    });

    return {
      name: format(day, 'EEE'),
      fullDate: format(day, 'dd/MM'),
      hours: parseFloat(total.toFixed(1)),
      isOvertime: total > 9 // Example threshold
    };
  });

  const cards = [
    {
      label: 'Horas Totales',
      value: `${summary.totalHours.toFixed(1)}h`,
      sub: `Regular: ${summary.regularHours.toFixed(1)}h`,
      icon: <Clock className="text-brand-accent" size={20} />
    },
    {
      label: 'Horas Extras',
      value: `${summary.overtimeHours.toFixed(1)}h`,
      sub: 'Multiplicador 1.5x',
      icon: <TrendingUp className="text-red-500" size={20} />
    },
    {
      label: 'Estimado Pago',
      value: `$${summary.estimatedEarnings?.toLocaleString('es-CL')}`,
      sub: settings.currency,
      icon: <CreditCard className="text-green-600" size={20} />
    },
    {
      label: 'Alistamiento',
      value: `${summary.alistamientoHours.toFixed(1)}h`,
      sub: 'Disponibilidad',
      icon: <Calendar className="text-orange-500" size={20} />
    }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="bg-white border border-brand-primary p-4 shadow-[4px_4px_0px_#00000010] flex flex-col gap-2">
            <div className="flex items-center justify-between opacity-60">
              <span className="col-header">{card.label}</span>
              {card.icon}
            </div>
            <div className="text-2xl font-bold data-value">{card.value}</div>
            <div className="text-[10px] font-mono uppercase opacity-40">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white border border-brand-primary p-6 shadow-[4px_4px_0px_#00000010]">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-bold tracking-tight uppercase">Jornada Semanal</h3>
          <span className="font-mono text-[10px] opacity-40">Semana: {format(start, 'dd MMM')} - {format(end, 'dd MMM')}</span>
        </div>
        
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', opacity: 0.5 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', opacity: 0.5 }} 
              />
              <Tooltip 
                cursor={{ fill: '#00000005' }}
                contentStyle={{ borderRadius: '0px', border: '1px solid #141414', fontSize: '12px', fontFamily: 'Inter' }}
              />
              <Bar dataKey="hours" radius={[0, 0, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.hours > (settings.weeklyContractHours / 5) ? '#3b82f6' : '#141414'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
