'use client';

import { motion } from 'motion/react';
import { Shield, Lock, Cpu, Eye, FileText, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link 
            href="/dashboard" 
            className="flex items-center gap-2 text-neutral-400 hover:text-neutral-900 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest">Kembali ke Dashboard</span>
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-neutral-900" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-neutral-900">Legal</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 md:py-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          {/* Hero Section */}
          <section className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-neutral-900 tracking-tighter leading-none">
              Syarat dan Ketentuan Layanan
            </h1>
            <p className="text-neutral-500 font-medium text-lg max-w-lg">
              Transparansi adalah inti dari kepercayaan. Ketahui bagaimana kami mengelola data dan AI Anda.
            </p>
            <div className="pt-4 flex items-center gap-2 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              <span>Terakhir Diperbarui: 5 Mei 2026</span>
              <span className="w-1 h-1 bg-neutral-200 rounded-full"></span>
              <span>Versi 1.1.0</span>
            </div>
          </section>

          {/* Guidelines Grid */}
          <div className="grid gap-8">
            {/* AI Usage */}
            <section className="p-8 bg-white border border-neutral-200 rounded-[2.5rem] shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-neutral-900 text-white rounded-2xl">
                  <Cpu className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Kebijakan AI & Prediksi</h2>
              </div>
              <div className="space-y-4 text-neutral-600 leading-relaxed text-sm">
                <p>
                  Aplikasi ini menggunakan teknologi kecerdasan buatan (Gemini AI) untuk memberikan wawasan keuangan dan prediksi arus kas.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Akurasi:</strong> Prediksi AI didasarkan pada data historis dan tidak menjamin hasil di masa depan. Gunakan sebagai referensi, bukan satu-satunya dasar pengambilan keputusan finansial.</li>
                  <li><strong>Privasi AI:</strong> Data transaksi Anda dianonimkan sebelum diproses oleh AI untuk menghasilkan Insight. Kami tidak menggunakan data Anda untuk melatih model AI pihak ketiga tanpa izin eksplisit.</li>
                  <li><strong>Otomatisasi:</strong> AI dapat mengkategorikan transaksi Anda secara otomatis. Anda bertanggung jawab untuk memeriksa kebenaran kategori tersebut.</li>
                </ul>
              </div>
            </section>

            {/* Data Management */}
            <section className="p-8 bg-white border border-neutral-200 rounded-[2.5rem] shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Privasi & Pengelolaan Data</h2>
              </div>
              <div className="space-y-4 text-neutral-600 leading-relaxed text-sm">
                <p>
                  Keamanan data Anda adalah prioritas utama kami. Kami menggunakan teknologi Firebase untuk penyimpanan data yang terenkripsi.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Kepemilikan Data:</strong> Anda memiliki 100% hak atas data finansial Anda. Anda dapat mengekspor atau menghapus semua data kapan saja melalui menu Pengaturan.</li>
                  <li><strong>Penyimpanan:</strong> Data transaksi, budget, dan goals disimpan di server Firestore yang aman dengan otentikasi Firebase.</li>
                  <li><strong>Akses Pihak Ketiga:</strong> Kami tidak pernah menjual atau membagikan data data pribadi Anda kepada pihak ketiga untuk tujuan pemasaran.</li>
                </ul>
              </div>
            </section>

            {/* User Responsibilities */}
            <section className="p-8 bg-white border border-neutral-200 rounded-[2.5rem] shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                  <FileText className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Tanggung Jawab Pengguna</h2>
              </div>
              <div className="space-y-4 text-neutral-600 leading-relaxed text-sm">
                <p>
                  Dengan menggunakan layanan ini, Anda setuju untuk mematuhi aturan berikut:
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Keamanan Akun:</strong> Anda bertanggung jawab menjaga kerahasiaan akun Google Anda yang digunakan untuk masuk.</li>
                  <li><strong>Input Data:</strong> Pastikan data yang Anda masukkan tidak melanggar hukum atau hak orang lain.</li>
                  <li><strong>Limitasi:</strong> Anda tidak diperbolehkan mencoba untuk mengeksploitasi celah keamanan atau menggunakan layanan ini untuk aktivitas ilegal (pencucian uang, dll).</li>
                </ul>
              </div>
            </section>
          </div>

          {/* Footer Page */}
          <footer className="pt-12 border-t border-neutral-200">
            <div className="text-center space-y-4">
              <p className="text-neutral-400 text-sm italic">
                &quot;Mengelola uang bukan tentang angka, tapi tentang kebebasan.&quot;
              </p>
              <Link 
                href="/dashboard"
                className="inline-block px-8 py-4 bg-neutral-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-200"
              >
                Setuju & Lanjutkan
              </Link>
            </div>
          </footer>
        </motion.div>
      </main>
    </div>
  );
}
