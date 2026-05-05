'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo } from 'react';
import { format, startOfDay, subDays, eachDayOfInterval, isSameDay } from 'date-fns';

export default function SpendingTrendChart({ transactions }: { transactions: any[] }) {
  const data = useMemo(() => {
    const last7Days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    });

    return last7Days.map(day => {
      const dailyExpenses = transactions
        .filter(t => t.type === 'expense' && isSameDay(t.date, day))
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        name: format(day, 'EEE'),
        amount: dailyExpenses
      };
    });
  }, [transactions]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
        <XAxis 
          dataKey="name" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fill: '#a3a3a3', fontSize: 10, fontWeight: 'bold' }}
          dy={10}
        />
        <YAxis 
          hide
        />
        <Tooltip
          cursor={{ fill: 'transparent' }}
          contentStyle={{ borderRadius: '8px', border: '1px solid #e5e5e5', boxShadow: 'none', fontSize: '10px' }}
          formatter={(value: any) => [new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(value)), 'Terpakai']}
        />
        <Bar 
          dataKey="amount" 
          fill="#171717" 
          radius={[2, 2, 0, 0]} 
          barSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
