'use client';

import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { db, logout } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit, where } from 'firebase/firestore';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Bell, 
  Menu, 
  LogOut, 
  LayoutDashboard, 
  History, 
  TrendingUp, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  Sparkles,
  Target,
  Settings,
  Shield,
  LineChart as LineChartIcon
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import ChatInterface from '@/components/ChatInterface';
import TransactionHistory from '@/components/TransactionHistory';
import CategoryPieChart from '@/components/CategoryPieChart';
import SpendingTrendChart from '@/components/SpendingTrendChart';
import InsightCards from '@/components/InsightCards';
import PredictiveCashFlow from '@/components/PredictiveCashFlow';
import BudgetPlanner from '@/components/BudgetPlanner';
import MicroGoals from '@/components/MicroGoals';
import DataManagement from '@/components/DataManagement';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'transactions'),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => {
        const data = doc.data();
        let dateVal = new Date();
        
        if (data.date) {
          if (typeof data.date.toDate === 'function') {
            dateVal = data.date.toDate();
          } else if (data.date instanceof Date) {
            dateVal = data.date;
          } else if (data.date?.seconds) {
            // Handle plain object (e.g. from JSON import)
            dateVal = new Date(data.date.seconds * 1000);
          } else if (typeof data.date === 'string' || typeof data.date === 'number') {
            dateVal = new Date(data.date);
          }
        }

        return {
          id: doc.id,
          ...data,
          date: dateVal
        };
      });
      setTransactions(docs);
    });

    return () => unsubscribe();
  }, [user]);

  const stats = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      balance: totalIncome - totalExpense,
      income: totalIncome,
      expense: totalExpense
    };
  }, [transactions]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neutral-900"></div>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral-200 transform transition-transform duration-300 lg:relative ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:w-0 lg:overflow-hidden'}`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="bg-neutral-900 p-1.5 rounded-lg text-white">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-neutral-900">FinAI</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-neutral-100 rounded-lg">
               <Plus className="w-5 h-5 rotate-45 text-neutral-500" />
            </button>
          </div>

          <nav className="space-y-1">
            <SidebarItem 
              icon={<LayoutDashboard className="w-4 h-4" />} 
              label="Overview" 
              active={activeTab === 'overview'} 
              onClick={() => { setActiveTab('overview'); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<History className="w-4 h-4" />} 
              label="Riwayat" 
              active={activeTab === 'history'} 
              onClick={() => { setActiveTab('history'); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<Target className="w-4 h-4" />} 
              label="Perencanaan" 
              active={activeTab === 'planning'} 
              onClick={() => { setActiveTab('planning'); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<MessageSquare className="w-4 h-4" />} 
              label="Asisten AI" 
              active={activeTab === 'chat'} 
              onClick={() => { setActiveTab('chat'); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
            />
            <SidebarItem 
              icon={<Settings className="w-4 h-4" />} 
              label="Pengaturan" 
              active={activeTab === 'settings'} 
              onClick={() => { setActiveTab('settings'); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
            />
            <div className="pt-4 mt-4 border-t border-neutral-100">
              <Link 
                href="/terms" 
                className="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-neutral-900 transition-all rounded-xl hover:bg-neutral-50 group"
              >
                <Shield className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Syarat & Ketentuan</span>
              </Link>
            </div>
          </nav>
        </div>

        <div className="absolute bottom-0 w-full p-6 border-t border-neutral-100 bg-white">
          <div className="flex items-center gap-3 mb-6">
            <Image 
              src={user.photoURL || 'https://picsum.photos/seed/avatar/40/40'} 
              width={36} 
              height={36} 
              className="w-9 h-9 rounded-full border border-neutral-200" 
              alt="avatar" 
              referrerPolicy="no-referrer"
            />
            <div className="overflow-hidden">
              <div className="font-semibold truncate text-xs text-neutral-900">{user.displayName}</div>
              <div className="text-[10px] text-neutral-400 truncate">{user.email}</div>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 transition-colors text-xs w-full"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto max-h-screen relative pb-10 bg-neutral-50/50">
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-neutral-200 px-4 md:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 hover:bg-neutral-100 rounded-md text-neutral-500">
              <Menu className="w-4 h-4" />
            </button>
            <h2 className="text-sm font-semibold text-neutral-900 capitalize">{activeTab}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-1.5 hover:bg-neutral-100 rounded-md text-neutral-400 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-neutral-900 rounded-full border border-white"></span>
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                  <StatCard 
                    label="Current Balance" 
                    value={formatCurrency(stats.balance)} 
                    icon={<Wallet className="text-blue-600" />}
                    color="blue"
                  />
                  <StatCard 
                    label="Total Income" 
                    value={formatCurrency(stats.income)} 
                    icon={<ArrowUpRight className="text-emerald-600" />}
                    color="emerald"
                    trend="+12% this month"
                  />
                  <StatCard 
                    label="Total Expenses" 
                    value={formatCurrency(stats.expense)} 
                    icon={<ArrowDownRight className="text-rose-600" />}
                    color="rose"
                    trend="+5% this month"
                  />
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Left Column */}
                  <div className="lg:col-span-2 space-y-8">
                    {/* Spending Trends */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="font-semibold text-sm text-neutral-900">Tren Pengeluaran</h3>
                        <select className="bg-neutral-50 border border-neutral-200 text-[10px] uppercase font-bold tracking-wider rounded-md px-2 py-1 focus:outline-none">
                          <option>7 Hari Terakhir</option>
                          <option>30 Hari Terakhir</option>
                        </select>
                      </div>
                      <div className="h-64">
                         <SpendingTrendChart transactions={transactions} />
                      </div>
                    </div>

                    {/* Quick Add Chat */}
                    <div className="bg-neutral-900 p-8 rounded-2xl text-white">
                        <div className="flex items-center gap-2 mb-4">
                          <Sparkles className="w-4 h-4 text-white/50" />
                          <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Pencatatan AI</span>
                        </div>
                        <h3 className="text-xl font-medium mb-6 tracking-tight">Catat pengeluaran secara instan</h3>
                        <ChatInterface inline />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-8">
                    {/* Category Breakdown */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200">
                      <h3 className="font-semibold text-sm text-neutral-900 mb-6">Per Kategori</h3>
                      <div className="h-64">
                         <CategoryPieChart transactions={transactions} />
                      </div>
                    </div>

                    {/* AI Insights */}
                    <InsightCards transactions={transactions} />

                    {/* Micro Goals */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200">
                      <MicroGoals />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <TransactionHistory transactions={transactions} />
              </motion.div>
            )}

            {activeTab === 'planning' && (
              <motion.div
                key="planning"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-8">
                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-neutral-200">
                      <BudgetPlanner transactions={transactions} />
                    </div>
                  </div>
                  <div className="space-y-8">
                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-neutral-200">
                      <PredictiveCashFlow transactions={transactions} />
                    </div>
                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-neutral-200">
                      <MicroGoals />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-3xl mx-auto h-[calc(100vh-12rem)] flex flex-col"
              >
                <div className="bg-white rounded-3xl border border-neutral-200 flex-1 overflow-hidden shadow-sm">
                  <ChatInterface full />
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-neutral-200">
                  <DataManagement />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-xs ${active ? 'bg-neutral-100 text-neutral-900 font-bold' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ label, value, icon, color, trend }: { label: string, value: string, icon: any, color: string, trend?: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-neutral-200">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 rounded-lg bg-neutral-50 text-neutral-500">
          {icon}
        </div>
        {trend && <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">{trend}</span>}
      </div>
      <div className="text-[10px] text-neutral-400 uppercase font-bold tracking-widest mb-1">{label}</div>
      <div className="text-xl font-medium tracking-tight text-neutral-900">{value}</div>
    </div>
  );
}
