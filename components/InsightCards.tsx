'use client';

import { Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { getFinancialInsights } from '@/lib/ai';
import { motion } from 'motion/react';

export default function InsightCards({ transactions }: { transactions: any[] }) {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchInsights = useCallback(async () => {
    if (transactions.length === 0) return;
    setLoading(true);
    try {
      const res = await getFinancialInsights(transactions);
      setInsights(res || 'No insights available.');
    } catch (e) {
      console.error(e);
      setInsights('Unable to generate insights at the moment.');
    } finally {
      setLoading(false);
    }
  }, [transactions]);

  useEffect(() => {
    let active = true;
    const loadInsights = async () => {
      if (active && transactions.length > 3 && !insights) {
        await fetchInsights();
      }
    };
    loadInsights();
    return () => { active = false; };
  }, [transactions.length, fetchInsights, insights]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-neutral-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-neutral-400" />
          <h3 className="font-semibold text-sm text-neutral-900">Wawasan FinAI</h3>
        </div>
        <button 
          onClick={fetchInsights}
          disabled={loading}
          className="p-1 hover:bg-neutral-100 rounded-md text-neutral-400 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center text-neutral-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-900" />
            <p className="text-[10px] uppercase font-bold tracking-widest px-4">Menganalisis...</p>
          </div>
        ) : insights ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-neutral-600 leading-relaxed divide-y divide-neutral-100"
          >
            {insights.split('\n').filter(line => line.trim()).map((line, i) => (
              <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                <p>{line.replace(/^\*|\d\.|-/, '').trim()}</p>
              </div>
            ))}
          </motion.div>
        ) : (
          <p className="text-xs text-neutral-400 italic text-center py-6">
            Butuh minimal 3 transaksi.
          </p>
        )}
      </div>
    </div>
  );
}
