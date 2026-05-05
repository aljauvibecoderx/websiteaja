'use client';

import { format } from 'date-fns';
import { db } from '@/lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { Trash2, ShoppingBag, Coffee, Car, Receipt, CreditCard, PlusCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function TransactionHistory({ transactions }: { transactions: any[] }) {
  const { user } = useAuth();

  const handleDelete = async (id: string) => {
    if (!user || !confirm('Are you sure you want to delete this track?')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'transactions', id));
    } catch (e) {
      console.error(e);
    }
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'Food': return <Coffee className="w-4 h-4" />;
      case 'Transport': return <Car className="w-4 h-4" />;
      case 'Shopping': return <ShoppingBag className="w-4 h-4" />;
      case 'Bills': return <Receipt className="w-4 h-4" />;
      case 'Income': return <PlusCircle className="w-4 h-4" />;
      case 'Investment':
      case 'Savings':
      case 'Mutual Funds': return <CreditCard className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'Food': return 'bg-orange-50';
      case 'Transport': return 'bg-blue-50';
      case 'Shopping': return 'bg-purple-50';
      case 'Bills': return 'bg-rose-50';
      case 'Income': return 'bg-emerald-50';
      default: return 'bg-gray-50';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50/50">
              <th className="px-6 py-3 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Transaksi</th>
              <th className="px-6 py-3 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Kategori</th>
              <th className="px-6 py-3 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Tanggal</th>
              <th className="px-6 py-3 text-[10px] font-bold text-neutral-400 uppercase tracking-widest text-right">Jumlah</th>
              <th className="px-6 py-3 text-[10px] font-bold text-neutral-400 uppercase tracking-widest text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {transactions.map((t) => (
              <tr key={t.id} className="group hover:bg-neutral-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neutral-50 text-neutral-400 group-hover:bg-white group-hover:text-neutral-900 transition-colors">
                      {getIcon(t.category)}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-neutral-900 border-b border-transparent group-hover:border-neutral-200 inline-block">{t.description || t.category}</div>
                      {t.rawInput && <div className="text-[10px] text-neutral-400 italic font-mono mt-0.5 truncate max-w-[200px]">&quot;{t.rawInput}&quot;</div>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    {t.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-[11px] text-neutral-500 font-medium">
                  {format(t.date, 'dd MMM yyyy')}
                </td>
                <td className={`px-6 py-4 text-right text-xs font-bold ${t.type === 'income' ? 'text-neutral-900' : 'text-neutral-900'}`}>
                  {t.type === 'income' ? '+' : '-'} {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(t.amount)}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => handleDelete(t.id)}
                    className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-neutral-400 italic text-xs">
                  Belum ada transaksi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
