'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { collection, getDocs, writeBatch, doc, query, orderBy, Timestamp } from 'firebase/firestore';
import { Download, Upload, Trash2, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DataManagement() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const exportData = async () => {
    if (!user) return;
    setLoading(true);
    setStatus(null);
    try {
      const data: any = {
        transactions: [],
        budgets: [],
        goals: [],
        chat_messages: [],
        exportDate: new Date().toISOString(),
        userId: user.uid
      };

      // Fetch all collections
      const collections = ['transactions', 'budgets', 'goals', 'chat_messages'];
      for (const col of collections) {
        const q = query(collection(db, 'users', user.uid, col));
        const snapshot = await getDocs(q);
        data[col] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `finance-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setStatus({ type: 'success', message: 'Data berhasil diekspor!' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Gagal mengekspor data.' });
    } finally {
      setLoading(false);
    }
  };

  const importData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setLoading(true);
    setStatus(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const batch = writeBatch(db);

        // Simple validation
        if (!json.transactions && !json.goals) throw new Error('Format file tidak valid');

        // Import transactions
        if (json.transactions) {
          json.transactions.forEach((t: any) => {
            const { id, ...data } = t;
            // Force current user ID to avoid permission errors
            data.userId = user.uid;
            // Convert date string back to Timestamp
            if (data.date) {
              const d = typeof data.date === 'string' ? new Date(data.date) : 
                       (data.date?.seconds ? new Date(data.date.seconds * 1000) : new Date());
              data.date = Timestamp.fromDate(d);
            }
            const ref = doc(collection(db, 'users', user.uid, 'transactions'));
            batch.set(ref, data);
          });
        }

        // Import goals
        if (json.goals) {
          json.goals.forEach((g: any) => {
            const { id, ...data } = g;
            // Convert createdAt string back to Timestamp
            if (data.createdAt) {
              const d = typeof data.createdAt === 'string' ? new Date(data.createdAt) : 
                       (data.createdAt?.seconds ? new Date(data.createdAt.seconds * 1000) : new Date());
              data.createdAt = Timestamp.fromDate(d);
            }
            if (data.deadline) {
              const d = typeof data.deadline === 'string' ? new Date(data.deadline) : 
                       (data.deadline?.seconds ? new Date(data.deadline.seconds * 1000) : new Date());
              data.deadline = Timestamp.fromDate(d);
            }
            const ref = doc(collection(db, 'users', user.uid, 'goals'));
            batch.set(ref, data);
          });
        }

        // Import budgets
        if (json.budgets) {
          json.budgets.forEach((b: any) => {
            const { id, ...data } = b;
            const ref = doc(collection(db, 'users', user.uid, 'budgets'));
            batch.set(ref, data);
          });
        }

        // Import chat messages
        if (json.chat_messages) {
          json.chat_messages.forEach((m: any) => {
            const { id, ...data } = m;
            if (data.createdAt) {
              const d = typeof data.createdAt === 'string' ? new Date(data.createdAt) : 
                       (data.createdAt?.seconds ? new Date(data.createdAt.seconds * 1000) : new Date());
              data.createdAt = Timestamp.fromDate(d);
            }
            const ref = doc(collection(db, 'users', user.uid, 'chat_messages'));
            batch.set(ref, data);
          });
        }

        await batch.commit();
        setStatus({ type: 'success', message: 'Data berhasil diimpor!' });
        window.location.reload(); // Refresh to see changes
      } catch (error) {
        console.error(error);
        setStatus({ type: 'error', message: 'Gagal mengimpor data. Pastikan format benar.' });
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const resetData = async () => {
    if (!user) return;
    setLoading(true);
    setStatus(null);
    try {
      const collections = ['transactions', 'budgets', 'goals', 'chat_messages', 'onboarding'];
      for (const col of collections) {
        const q = query(collection(db, 'users', user.uid, col));
        const snapshot = await getDocs(q);
        const batch = writeBatch(db);
        snapshot.docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
      }
      setStatus({ type: 'success', message: 'Semua data telah dihapus.' });
      setShowConfirmReset(false);
      window.location.reload();
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Gagal mereset data.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900">Manajemen Data</h3>
        <p className="text-[10px] text-neutral-400 font-medium">Ekspor, impor, atau bersihkan data Anda</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export/Import Section */}
        <div className="space-y-3">
          <button 
            onClick={exportData}
            disabled={loading}
            className="w-full flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-2xl hover:border-neutral-900 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-neutral-50 rounded-xl text-neutral-900 group-hover:bg-neutral-900 group-hover:text-white transition-all">
                <Download className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="block text-sm font-bold text-neutral-900">Ekspor Data</span>
                <span className="block text-[10px] text-neutral-400">Unduh data sebagai JSON</span>
              </div>
            </div>
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-neutral-400" /> : null}
          </button>

          <label className="w-full flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-2xl hover:border-neutral-900 transition-all group cursor-pointer">
            <input type="file" accept=".json" onChange={importData} className="hidden" disabled={loading} />
            <div className="flex items-center gap-3">
              <div className="p-2 bg-neutral-50 rounded-xl text-neutral-900 group-hover:bg-neutral-900 group-hover:text-white transition-all">
                <Upload className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="block text-sm font-bold text-neutral-900">Impor Data</span>
                <span className="block text-[10px] text-neutral-400">Unggah file JSON cadangan</span>
              </div>
            </div>
          </label>
        </div>

        {/* Danger Zone */}
        <div className="p-4 bg-red-50/50 border border-red-100 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Zona Berbahaya</span>
          </div>
          
          <p className="text-[11px] text-red-800/70 font-medium">
            Tindakan ini akan menghapus seluruh data transaksi, budget, dan goals Anda secara permanen.
          </p>

          {!showConfirmReset ? (
            <button 
              onClick={() => setShowConfirmReset(true)}
              className="w-full py-2.5 bg-red-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-700 transition-all"
            >
              Reset Semua Data
            </button>
          ) : (
            <div className="space-y-2">
              <button 
                onClick={resetData}
                disabled={loading}
                className="w-full py-2.5 bg-red-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SAYA YAKIN, HAPUS SEMUA'}
              </button>
              <button 
                onClick={() => setShowConfirmReset(false)}
                className="w-full py-2 text-neutral-400 text-[10px] font-bold uppercase tracking-widest"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {status && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`p-3 rounded-xl flex items-center gap-3 ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}
          >
            {status.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span className="text-[11px] font-bold">{status.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
