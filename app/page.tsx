'use client';

import { useAuth } from '@/lib/auth-context';
import { signInWithGoogle } from '@/lib/firebase';
import { motion } from 'motion/react';
import { Wallet, PieChart, MessageSquare, TrendingUp, ChevronRight, CheckCircle2, ShieldCheck, HelpCircle, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Image from 'next/image';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neutral-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 overflow-x-hidden font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-neutral-900 p-1.5 rounded-lg text-white">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight">FinAI</span>
          </div>
          <button 
            onClick={signInWithGoogle}
            className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            Masuk
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-50 border border-neutral-100 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neutral-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-neutral-500"></span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">v2.0 AI Engine Live</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-medium tracking-tight mb-6 text-neutral-900">
              Kelola keuangan <br className="hidden md:block" />
              <span className="text-neutral-400">semudah berkirim pesan.</span>
            </h1>
            <p className="text-sm md:text-base text-neutral-500 mb-10 max-w-xl mx-auto leading-relaxed">
              Lupakan spreadsheet yang rumit. Catat pengeluaran, investasi, dan tabungan Anda melalui asisten AI yang cerdas dan simpel.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={signInWithGoogle}
                className="bg-neutral-900 text-white px-8 py-3.5 rounded-full text-sm font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-neutral-800 transition-all transform hover:scale-[1.02] active:scale-[0.98] group"
              >
                Mulai Sekarang
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-neutral-100 overflow-hidden relative">
                    <Image 
                      src={`https://picsum.photos/seed/user${i}/32/32`} 
                      alt="user" 
                      fill 
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
                <div className="text-[10px] items-center flex pl-4 text-neutral-400 font-bold uppercase">500+ Pengguna Bergabung</div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-20 relative max-w-5xl mx-auto rounded-3xl overflow-hidden border border-neutral-200 bg-neutral-50/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)]"
          >
             {/* Simple Mock Dashboard */}
             <div className="p-4 md:p-12">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Saldo', value: 'Rp 12.5M' },
                    { label: 'Terpakai', value: 'Rp 4.2M' },
                    { label: 'Investasi', value: 'Rp 2M' },
                    { label: 'Tabungan', value: 'Rp 1.8M' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white border border-neutral-100 p-4 rounded-2xl text-left">
                      <div className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">{stat.label}</div>
                      <div className="text-lg font-medium text-neutral-900">{stat.value}</div>
                    </div>
                  ))}
                </div>
                <div className="h-64 md:h-80 bg-white border border-neutral-100 rounded-2xl flex items-end p-8 gap-3">
                  {[30, 50, 40, 70, 45, 80, 60, 90, 75, 40, 60, 50, 85, 70, 95].map((h, i) => (
                    <div key={i} className="flex-1 bg-neutral-900 rounded-sm opacity-[0.05] hover:opacity-100 transition-opacity cursor-pointer" style={{ height: `${h}%` }}></div>
                  ))}
                </div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="py-12 border-y border-neutral-100 bg-neutral-50/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-20 grayscale opacity-40">
            <span className="text-xl font-black italic tracking-tighter">FINANCE.CO</span>
            <span className="text-xl font-black italic tracking-tighter">STARTUP.IN</span>
            <span className="text-xl font-black italic tracking-tighter">BUDGET.LY</span>
            <span className="text-xl font-black italic tracking-tighter">AI.STRAT</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 mb-4">Fitur Utama</h2>
            <p className="text-3xl font-medium tracking-tight text-neutral-900">Segala yang Anda butuhkan <br /> untuk finansial yang sehat.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-16">
            <div>
              <div className="bg-neutral-50 w-12 h-12 rounded-xl flex items-center justify-center mb-8 text-neutral-900 border border-neutral-100">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Natural Language</h3>
              <p className="text-xs text-neutral-500 leading-loose">
                Ketik &quot;Tadi beli kopi 25rb&quot; dan AI kami akan mengategorikannya secara otomatis. Tidak ada formulir yang membosankan.
              </p>
            </div>
            <div>
              <div className="bg-neutral-50 w-12 h-12 rounded-xl flex items-center justify-center mb-8 text-neutral-900 border border-neutral-100">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Smart Planning</h3>
              <p className="text-xs text-neutral-500 leading-loose">
                Atur anggaran untuk investasi dan tabungan secara otomatis dengan bantuan rekomendasi AI yang personal berdasarkan habit Anda.
              </p>
            </div>
            <div>
              <div className="bg-neutral-50 w-12 h-12 rounded-xl flex items-center justify-center mb-8 text-neutral-900 border border-neutral-100">
                <PieChart className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Minimalist Design</h3>
              <p className="text-xs text-neutral-500 leading-loose">
                Visualisasi data yang bersih dan elegan, dirancang untuk fokus pada apa yang benar-benar penting bagi pertumbuhan kekayaan Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why FinAI (Advantages) */}
      <section className="py-32 bg-neutral-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 mb-4">Perbandingan</h2>
            <p className="text-3xl font-medium tracking-tight text-neutral-900">Mengapa beralih ke FinAI?</p>
          </div>
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <div className="p-8 rounded-3xl border border-neutral-200 bg-white shadow-sm opacity-60">
              <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-8">Cara Tradisional</h4>
              <ul className="space-y-6">
                {[
                  'Input manual yang membosankan',
                  'Kategori berantakan dan tidak konsisten',
                  'Tidak ada prediksi masa depan',
                  'Spreadsheet rumit sulit dibuka di mobile'
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3 text-xs text-neutral-500">
                    <XCircle className="w-4 h-4 text-neutral-300 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-8 rounded-3xl border-2 border-neutral-900 bg-white shadow-xl scale-105">
              <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-900 mb-8 flex items-center gap-2">
                FinAI <span className="bg-neutral-900 text-white text-[8px] px-1.5 py-0.5 rounded">Smart</span>
              </h4>
              <ul className="space-y-6">
                {[
                  'Catat via chat, biarkan AI bekerja',
                  'Auto-kategori cerdas & akurat',
                  'Prediksi arus kas 30 hari ke depan',
                  'Dashboard minimalis secepat kilat'
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3 text-xs font-bold text-neutral-900">
                    <CheckCircle2 className="w-4 h-4 text-neutral-900 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-32 bg-neutral-900 text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-3xl font-medium tracking-tight mb-12">Mulai dalam 3 langkah mudah.</h2>
              <div className="space-y-12">
                {[
                  { step: '01', title: 'Hubungkan Akun', desc: 'Masuk dengan Google dalam satu klik. Data Anda aman dan terenkripsi.' },
                  { step: '02', title: 'Catat Apapun', desc: 'Kirim pesan ke asisten AI tentang pengeluaran atau pemasukan harian Anda.' },
                  { step: '03', title: 'Terima Insight', desc: 'Dapatkan laporan otomatis dan saran investasi cerdas setiap minggu.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="text-lg font-black text-white/20 italic tracking-tighter">{item.step}</div>
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest mb-2">{item.title}</h4>
                      <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-3xl border border-white/5 flex items-center justify-center p-8">
                 <div className="w-full bg-white/5 rounded-2xl p-6 border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-2 h-2 rounded-full bg-neutral-500"></div>
                      <div className="h-2 w-20 bg-neutral-700 rounded-full"></div>
                    </div>
                    <div className="space-y-4">
                      <div className="h-4 w-full bg-white/10 rounded-lg"></div>
                      <div className="h-4 w-4/5 bg-white/10 rounded-lg"></div>
                      <div className="h-4 w-3/4 bg-white/10 rounded-lg"></div>
                    </div>
                 </div>
              </div>
              <div className="absolute -right-12 -top-12 w-64 h-64 bg-white/5 blur-3xl rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-neutral-900 rounded-[3rem] p-8 md:p-20 relative overflow-hidden">
            <div className="relative z-10 grid md:grid-cols-2 gap-16 items-center">
              <div>
                <div className="bg-white/10 w-12 h-12 rounded-xl flex items-center justify-center mb-8 text-white">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="text-3xl font-medium tracking-tight text-white mb-6">Keamanan data Anda adalah prioritas utama kami.</h2>
                <p className="text-neutral-400 text-xs leading-relaxed mb-8">
                  Kami menggunakan enkripsi tingkat bank untuk memastikan data finansial Anda tetap pribadi. Kami tidak pernah melihat atau menjual data personal Anda kepada pihak manapun.
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="px-4 py-2 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white">AES-256 Encryption</div>
                  <div className="px-4 py-2 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white">Google Auth Only</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Uptime', value: '99.9%' },
                  { label: 'Daily Backup', value: 'Automatic' },
                  { label: 'Privacy', value: 'First' },
                  { label: 'Compliance', value: 'GDPR' }
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">{item.label}</div>
                    <div className="text-lg font-medium text-white">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.05)_0%,transparent_50%)]"></div>
          </div>
        </div>
      </section>
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-neutral-50 p-12 rounded-3xl border border-neutral-100">
               <div className="flex gap-1 mb-6">
                 {[1,2,3,4,5].map(i => <div key={i} className="w-3 h-3 bg-neutral-900 rounded-full"></div>)}
               </div>
               <p className="text-xl font-medium tracking-tight mb-8 leading-relaxed">
                 &quot;Sangat simpel. Saya tidak pernah konsisten mencatat keuangan sebelum menemukan FinAI. Fitur chat-nya benar-benar game changer.&quot;
               </p>
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-200"></div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest">Andi Pratama</div>
                    <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Product Designer</div>
                  </div>
               </div>
            </div>
            <div className="bg-neutral-50 p-12 rounded-3xl border border-neutral-100">
               <div className="flex gap-1 mb-6">
                 {[1,2,3,4,5].map(i => <div key={i} className="w-3 h-3 bg-neutral-900 rounded-full"></div>)}
               </div>
               <p className="text-xl font-medium tracking-tight mb-8 leading-relaxed">
                 &quot;Analisis investasinya sangat membantu. Saya jadi tahu berapa yang harus dialokasikan ke reksadana setiap minggunya.&quot;
               </p>
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-200"></div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest">Sarah Wijaya</div>
                    <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Entrepreneur</div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 border-t border-neutral-100">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 mb-4">Pertanyaan Umum</h2>
            <p className="text-3xl font-medium tracking-tight text-neutral-900">Mungkin Anda bertanya-tanya.</p>
          </div>
          <div className="space-y-8">
            {[
              { q: "Apakah FinAI gratis?", a: "Selama masa beta, seluruh fitur premium FinAI dapat diakses secara gratis. Kami menghargai masukan dari pengguna awal untuk menyempurnakan asisten AI kami." },
              { q: "Bagaimana cara mencatat pengeluaran?", a: "Cukup buka dashboard chat dan ketik secara natural seperti 'Maksi di Warteg 20rb'. AI kami akan secara cerdas mengenali jumlah dan kategorinya." },
              { q: "Dapatkah saya mengekspor data?", a: "Ya, di dalam dashboard Anda dapat mengekspor seluruh riwayat transaksi ke format CSV kapan saja Anda membutuhkannya." },
              { q: "Apakah data saya aman?", a: "Sangat aman. Kami menggunakan infrastruktur Google Firebase yang memiliki standar keamanan industri tertinggi. Akses hanya dimungkinkan melalui akun Google Anda sendiri." }
            ].map((item, i) => (
              <div key={i} className="group border-b border-neutral-100 pb-8">
                <div className="flex items-center gap-4 mb-4">
                  <HelpCircle className="w-4 h-4 text-neutral-300" />
                  <h4 className="text-sm font-bold text-neutral-900">{item.q}</h4>
                </div>
                <p className="text-xs text-neutral-500 leading-loose pl-8">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 bg-neutral-50">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-8">Siap menguasai uang Anda?</h2>
          <p className="text-neutral-500 mb-12">Dapatkan akses instan ke seluruh fitur premium FinAI secara gratis selama masa beta.</p>
          <button
            onClick={signInWithGoogle}
            className="bg-neutral-900 text-white px-12 py-4 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200"
          >
            Mulai Gratis Sekarang
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-neutral-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="bg-neutral-900 p-1 rounded-md text-white">
                <Wallet className="w-3 h-3" />
              </div>
              <span className="font-bold text-sm tracking-tight">FinAI</span>
            </div>
            <div className="flex gap-8">
               <a href="#" className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900">Kebijakan Privasi</a>
               <a href="#" className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900">Syarat & Ketentuan</a>
               <a href="#" className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900">Bantuan</a>
            </div>
            <div className="text-neutral-400 text-[10px] uppercase font-bold tracking-[0.2em]">
              © 2026 FinAI Tracker.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
