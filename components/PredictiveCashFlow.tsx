'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useMemo } from 'react';
import { format, addDays, eachDayOfInterval, isSameDay, subDays } from 'date-fns';

export default function PredictiveCashFlow({ transactions }: { transactions: any[] }) {
  const data = useMemo(() => {
    // 1. Calculate current average daily burn
    const last30Days = transactions.filter(t => t.date > subDays(new Date(), 30));
    const totalSpent = last30Days.reduce((sum, t) => t.type === 'expense' ? sum + t.amount : sum - t.amount, 0);
    const avgDailyBurn = totalSpent / Math.max(30, 1);

    // 2. Calculate current balance
    const currentBalance = transactions.reduce((sum, t) => t.type === 'income' ? sum + t.amount : sum - t.amount, 0);

    // 3. Project for next 30 days
    const projection = [];
    let runningBalance = currentBalance;

    // Past 7 days
    for (let i = 7; i >= 1; i--) {
        const day = subDays(new Date(), i);
        const daySpent = transactions
            .filter(t => isSameDay(t.date, day))
            .reduce((sum, t) => t.type === 'expense' ? sum + t.amount : sum - t.amount, 0);
        
        projection.push({
            name: format(day, 'MMM d'),
            balance: runningBalance - daySpent,
            type: 'actual'
        });
    }

    // Today
    projection.push({
        name: 'Today',
        balance: currentBalance,
        type: 'current'
    });

    // Future 30 days
    for (let i = 1; i <= 30; i++) {
      const day = addDays(new Date(), i);
      runningBalance -= avgDailyBurn;
      projection.push({
        name: format(day, 'MMM d'),
        balance: Math.max(0, runningBalance),
        type: 'predicted'
      });
    }

    return projection;
  }, [transactions]);

  const criticalDate = data.find(d => d.type === 'predicted' && d.balance <= 0);
  const thirtyDayPrediction = data[data.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-xs uppercase tracking-[0.1em] text-neutral-900">Prediksi Arus Kas 30 Hari</h3>
          <p className="text-[10px] text-neutral-400 font-medium tracking-tight">Berdasarkan kebiasaan pengeluaran 30 hari terakhir</p>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Estimasi Saldo</div>
          <div className={`text-sm font-bold ${thirtyDayPrediction.balance < 0 ? 'text-red-500' : 'text-neutral-900'}`}>
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(thirtyDayPrediction.balance)}
          </div>
        </div>
      </div>

      <div className="h-64 mt-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#a3a3a3', fontSize: 10 }}
              interval={4}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e5e5', boxShadow: 'none' }}
              labelStyle={{ fontWeight: 'bold', fontSize: '10px', color: '#171717' }}
              itemStyle={{ fontSize: '10px', color: '#404040' }}
              formatter={(value: any) => [new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(value)), 'Saldo']}
            />
            <ReferenceLine x="Today" stroke="#404040" strokeDasharray="3 3" />
            <Line 
              type="monotone" 
              dataKey="balance" 
              stroke="#171717" 
              strokeWidth={2} 
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-4 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
         <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">
           Garis padat menunjukkan saldo historis. Garis putus-putus memprediksi posisi saldo Anda dalam 2 minggu ke depan jika pola pengeluaran tidak berubah.
         </p>
      </div>
    </div>
  );
}
