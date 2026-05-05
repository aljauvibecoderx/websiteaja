'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { Target, Plus, Trash2, CheckCircle2, ChevronRight, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  isCompleted: boolean;
}

export default function MicroGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'goals'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGoals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal)));
    });
    return () => unsubscribe();
  }, [user]);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title || !amount) return;
    setIsLoading(true);
    try {
      await addDoc(collection(db, 'users', user.uid, 'goals'), {
        title,
        targetAmount: Number(amount),
        currentAmount: 0,
        isCompleted: false,
        createdAt: serverTimestamp()
      });
      setTitle('');
      setAmount('');
      setShowAddForm(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleGoal = async (goal: Goal) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'goals', goal.id), {
      isCompleted: !goal.isCompleted
    });
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'goals', id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900">Micro Goals</h3>
          <p className="text-[10px] text-neutral-400 font-medium">Target finansial jangka pendek Anda</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-2 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-all shadow-lg shadow-neutral-200"
        >
          {showAddForm ? <Trash2 className="w-4 h-4 rotate-45" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleAddGoal}
            className="p-5 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-4"
          >
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Nama Goal</label>
              <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Beli Laptop, Liburan, dll"
                className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Target (Rp)</label>
              <input 
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Misal: 15000000"
                className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                required
              />
            </div>
            <button 
              disabled={isLoading}
              className="w-full bg-neutral-900 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Goal'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid gap-3">
        {goals.length === 0 ? (
          <div className="text-center py-12 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
            <Target className="w-8 h-8 text-neutral-200 mx-auto mb-3" />
            <p className="text-[11px] text-neutral-400 font-medium italic">Belum ada target? Mulai buat satu!</p>
          </div>
        ) : (
          goals.map((goal) => (
            <motion.div 
              key={goal.id}
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-4 rounded-3xl border transition-all ${
                goal.isCompleted ? 'bg-emerald-50/50 border-emerald-100 opacity-75' : 'bg-white border-neutral-100 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`p-3 rounded-2xl ${goal.isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-neutral-50 text-neutral-900'}`}>
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-bold tracking-tight ${goal.isCompleted ? 'line-through text-neutral-400' : 'text-neutral-900'}`}>
                      {goal.title}
                    </h4>
                    <p className={`text-[11px] font-bold ${goal.isCompleted ? 'text-emerald-600' : 'text-neutral-400'}`}>
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(goal.targetAmount)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleGoal(goal)}
                    className={`p-2 rounded-xl transition-all ${
                      goal.isCompleted ? 'bg-emerald-500 text-white' : 'bg-neutral-50 text-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => deleteGoal(goal.id)}
                    className="p-2 text-neutral-300 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {!goal.isCompleted && (
                <div className="mt-4 pt-4 border-t border-neutral-50 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span className="text-[9px] font-black uppercase tracking-tighter text-neutral-400">Keep it up!</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-200" />
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
