'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { parseFinancialInput } from '@/lib/ai';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { Send, Loader2, Bot, CheckCircle2, ShoppingBag, Utensils, Pizza, Car, Receipt, History, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  createdAt: Date | Timestamp;
  status?: 'processing' | 'done' | 'error';
  richText?: React.ReactNode;
}

const SUGGESTIONS = [
  { icon: <Pizza className="w-3 h-3" />, text: "Makan malam 75rb" },
  { icon: <Car className="w-3 h-3" />, text: "Grab ke kantor 30rb" },
  { icon: <Receipt className="w-3 h-3" />, text: "Bayar listrik 200rb" },
];

export default function ChatInterface({ inline, full }: { inline?: boolean, full?: boolean }) {
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persistence: Fetch history from Firestore
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'chat_messages'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isProcessing]);

  const saveMessage = async (text: string, sender: 'user' | 'ai') => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'chat_messages'), {
        text,
        sender,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error saving message:", error);
    }
  };

  const handleSubmit = async (e?: React.FormEvent, overrideInput?: string) => {
    if (e) e.preventDefault();
    const finalInput = overrideInput || input;
    if (!finalInput.trim() || !user || isProcessing) return;

    setInput('');
    setIsProcessing(true);

    // Save user message to Firestore
    await saveMessage(finalInput, 'user');

    try {
      const parsedData = await parseFinancialInput(finalInput);
      
      // Save transaction
      await addDoc(collection(db, 'users', user.uid, 'transactions'), {
        ...parsedData,
        userId: user.uid,
        date: new Date(parsedData.date),
        createdAt: serverTimestamp(),
        rawInput: finalInput
      });

      const formattedAmount = new Intl.NumberFormat('id-ID', { 
        style: 'currency', 
        currency: 'IDR', 
        minimumFractionDigits: 0 
      }).format(parsedData.amount);

      const botText = `Berhasil mencatat ${parsedData.type === 'expense' ? 'pengeluaran' : 'pemasukan'} sebesar ${formattedAmount} untuk kategori ${parsedData.category}.`;
      
      // Save bot response to Firestore
      await saveMessage(botText, 'ai');

    } catch (error) {
      const errorText = "Maaf, saya tidak mengerti. Coba sebutkan jumlah dan untuk apa (contoh: 'Kopi 20rb').";
      await saveMessage(errorText, 'ai');
    } finally {
      setIsProcessing(false);
    }
  };

  if (inline) {
    return (
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="relative group">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik 'Kopi 25rb'..."
            disabled={isProcessing}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-6 pr-14 text-white placeholder:text-neutral-500 outline-none focus:bg-white/10 transition-all font-medium text-sm"
          />
          <button 
            type="submit"
            disabled={isProcessing}
            className="absolute right-2 top-2 bottom-2 aspect-square bg-white text-neutral-900 rounded-lg flex items-center justify-center hover:bg-neutral-100 transition-all disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSubmit(undefined, s.text)}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 text-[10px] uppercase font-bold tracking-widest border border-white/5 transition-colors"
            >
              {s.icon}
              {s.text}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const renderMessageContent = (msg: Message) => {
    // Simple logic to detect if message is a success log for pretty rendering
    if (msg.sender === 'ai' && msg.text.includes('Berhasil mencatat')) {
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-500 font-bold text-[10px] uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tercatat</span>
          </div>
          <p>{msg.text}</p>
        </div>
      );
    }
    return msg.text;
  };

  const getMessageTime = (createdAt: any) => {
    if (!createdAt) return '';
    const date = createdAt instanceof Timestamp ? createdAt.toDate() : new Date(createdAt);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMessageDateLabel = (createdAt: any) => {
    if (!createdAt) return '';
    const date = createdAt instanceof Timestamp ? createdAt.toDate() : new Date(createdAt);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Hari Ini';
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className={`flex flex-col h-full bg-white ${full ? 'rounded-3xl shadow-xl' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center shadow-lg shadow-neutral-200">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-neutral-900">FinAI Intelligence</h3>
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-tighter">System Active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2 rounded-xl transition-all ${showHistory ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50'}`}
          >
            <History className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-8 overflow-y-auto mb-4 scroll-smooth px-6 py-8 pb-4 relative">
        {messages.length === 0 && !isProcessing && (
          <div className="text-center py-20 flex flex-col items-center justify-center gap-6">
            <div className="bg-neutral-50 p-8 rounded-[2rem] border border-neutral-100 relative shadow-sm">
              <Bot className="w-12 h-12 text-neutral-900 opacity-20" />
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-amber-400 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h4 className="text-lg font-medium tracking-tight text-neutral-900">Mulai Catat Keuangan Anda</h4>
              <p className="text-[11px] text-neutral-400 max-w-[240px] mx-auto leading-relaxed font-medium">
                Gunakan bahasa santai seperti &quot;Tadi beli mcd 55rb&quot;. Saya akan mengurus kategorinya untuk Anda.
              </p>
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const dateLabel = getMessageDateLabel(msg.createdAt);
            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            const prevDateLabel = prevMsg ? getMessageDateLabel(prevMsg.createdAt) : null;
            const showDate = dateLabel !== prevDateLabel;

            return (
              <div key={msg.id || idx} className="space-y-6">
                {showDate && (
                  <div className="flex justify-center py-4">
                    <span className="px-4 py-1 rounded-full bg-neutral-50 text-[9px] font-bold uppercase tracking-widest text-neutral-400 border border-neutral-100">
                      {dateLabel}
                    </span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, scale: 0.98, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl p-4 text-[13px] leading-relaxed shadow-sm relative ${
                    msg.sender === 'user' 
                      ? 'bg-neutral-900 text-white rounded-tr-none' 
                      : 'bg-neutral-50 text-neutral-800 border border-neutral-100 rounded-tl-none'
                  }`}>
                    {renderMessageContent(msg)}
                    <div className={`text-[9px] mt-2 opacity-50 font-bold uppercase tracking-tighter ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {getMessageTime(msg.createdAt)}
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
        
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-start"
          >
            <div className="bg-neutral-50 border border-neutral-100 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce"></span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-6 pt-0">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 no-scrollbar">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSubmit(undefined, s.text)}
              className="whitespace-nowrap px-4 py-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-[10px] font-bold uppercase tracking-widest text-neutral-500 border border-neutral-100 transition-all shrink-0 hover:scale-[1.03] active:scale-[0.97]"
            >
              {s.text}
            </button>
          ))}
        </div>
        
        <form onSubmit={handleSubmit} className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis pesan Anda..."
            disabled={isProcessing}
            className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl py-4 px-6 pr-14 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:bg-white focus:border-neutral-200 focus:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.05)] transition-all"
          />
          <button 
            type="submit"
            disabled={isProcessing}
            className="absolute right-2.5 top-2.5 bottom-2.5 aspect-square bg-neutral-900 text-white rounded-xl flex items-center justify-center hover:bg-neutral-800 transition-all disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <p className="text-[9px] text-neutral-400 text-center mt-4 uppercase tracking-[0.2em] font-black opacity-50">
          FinAI Hybrid OS / v2.1
        </p>
      </div>
    </div>
  );
}


