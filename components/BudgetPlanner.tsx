'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, setDoc, query } from 'firebase/firestore';
import { generateAIBudget } from '@/lib/ai';
import { Sparkles, Loader2, Save, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';

export default function BudgetPlanner({ transactions }: { transactions: any[] }) {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'budgets'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBudgets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const categoryProgress = useMemo(() => {
    const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Investment', 'Savings', 'Mutual Funds', 'Others'];
    const categoryTranslations: any = {
      'Food': 'Makanan',
      'Transport': 'Transportasi',
      'Shopping': 'Belanja',
      'Bills': 'Tagihan',
      'Investment': 'Investasi',
      'Savings': 'Tabungan',
      'Mutual Funds': 'Reksadana',
      'Others': 'Lainnya'
    };

    return categories.map(cat => {
      const budget = budgets.find(b => b.category === cat && b.month === currentMonth);
      const spent = transactions
        .filter(t => {
          if (t.type !== 'expense' || t.category !== cat) return false;
          const tMonth = t.date instanceof Date 
            ? t.date.toISOString().slice(0, 7) 
            : new Date(t.date?.seconds * 1000).toISOString().slice(0, 7);
          return tMonth === currentMonth;
        })
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        category: cat,
        label: categoryTranslations[cat] || cat,
        limit: budget?.limit || 0,
        spent
      };
    });
  }, [budgets, transactions, currentMonth]);

  const handleGenerateAI = async () => {
    if (!user || transactions.length < 5) return;
    setIsGenerating(true);
    try {
      const suggestions = await generateAIBudget(transactions);
      for (const [category, limit] of Object.entries(suggestions)) {
        await setDoc(doc(db, 'users', user.uid, 'budgets', `${currentMonth}-${category}`), {
          category,
          limit,
          month: currentMonth
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-neutral-900">Anggaran Bulanan</h3>
        <button
          onClick={handleGenerateAI}
          disabled={isGenerating}
          className="flex items-center gap-2 text-[10px] font-bold bg-neutral-900 text-white px-3 py-1.5 rounded-lg hover:bg-neutral-800 transition-all disabled:opacity-50 uppercase tracking-wider"
        >
          {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
          AI Auto-Budget
        </button>
      </div>

      <div className="space-y-4">
        {categoryProgress.map((item) => {
          const percent = item.limit > 0 ? Math.min(100, (item.spent / item.limit) * 100) : 0;
          const isOver = item.spent > item.limit && item.limit > 0;

          return (
            <div key={item.category} className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <div className="text-xs font-bold text-neutral-900">{item.label}</div>
                  <div className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Terpakai {formatCurrency(item.spent)}</div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold ${isOver ? 'text-red-500' : 'text-neutral-900'}`}>{item.limit > 0 ? formatCurrency(item.limit) : 'Set Limit'}</div>
                  <div className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">{item.limit > 0 ? `${Math.round(percent)}% used` : 'No budget'}</div>
                </div>
              </div>
              <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  className={`h-full transition-colors ${isOver ? 'bg-red-500' : percent > 80 ? 'bg-neutral-900' : 'bg-neutral-900'}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {transactions.length < 5 && (
        <p className="text-xs text-gray-400 text-center italic">
          Butuh lebih banyak transaksi untuk generate anggaran pintar via AI.
        </p>
      )}
    </div>
  );
}
