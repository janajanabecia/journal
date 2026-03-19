import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import NewTrade from './pages/NewTrade';
import TradeHistory from './pages/TradeHistory';
import WeeklyReview from './pages/WeeklyReview';
import { LayoutDashboard, PlusCircle, History, CalendarDays, Sun, Moon, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Page = 'dashboard' | 'new' | 'history' | 'review';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'summer'>('dark');

  useEffect(() => {
    if (theme === 'summer') {
      document.body.classList.add('theme-summer');
    } else {
      document.body.classList.remove('theme-summer');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'summer' : 'dark');
  };

  const handleEditTrade = (id: string) => {
    setEditingTradeId(id);
    setCurrentPage('new');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key="dashboard" />;
      case 'new':
        return (
          <NewTrade 
            key="new"
            onSave={() => {
              setCurrentPage('history');
              setEditingTradeId(null);
            }} 
            editingTradeId={editingTradeId || undefined}
          />
        );
      case 'history':
        return <TradeHistory key="history" onEdit={handleEditTrade} />;
      case 'review':
        return <WeeklyReview key="review" />;
      default:
        return <Dashboard key="dashboard" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-50 font-sans selection:bg-emerald-500/30">
      {/* Sidebar / Navigation */}
      <div className="flex h-screen overflow-hidden">
        <aside className="w-64 border-r border-white/5 bg-[#0a0a0a] flex flex-col hidden md:flex relative z-20">
          <div className="p-6">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <div className="w-6 h-6 bg-[#00ff88]/10 border border-[#00ff88]/20 rounded flex items-center justify-center">
                <span className="text-[10px] text-[#00ff88] font-mono">FX</span>
              </div>
              <span className="text-zinc-50">
                TradeJournal
              </span>
            </h1>
          </div>
          
          <nav className="flex-1 px-3 space-y-1 mt-2">
            <button
              onClick={() => { setCurrentPage('dashboard'); setEditingTradeId(null); }}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-300 relative group ${
                currentPage === 'dashboard' ? 'text-zinc-50 bg-[#1a1a1a] border border-white/5' : 'text-zinc-400 hover:text-zinc-50 hover:bg-white/[0.02]'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 relative z-10" />
              <span className="font-medium text-sm relative z-10">Dashboard</span>
            </button>
            <button
              onClick={() => { setCurrentPage('new'); setEditingTradeId(null); }}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-300 relative group ${
                currentPage === 'new' ? 'text-zinc-50 bg-[#1a1a1a] border border-white/5' : 'text-zinc-400 hover:text-zinc-50 hover:bg-white/[0.02]'
              }`}
            >
              <PlusCircle className="h-4 w-4 relative z-10" />
              <span className="font-medium text-sm relative z-10">{editingTradeId ? 'Edit Trade' : 'Log Trade'}</span>
            </button>
            <button
              onClick={() => { setCurrentPage('history'); setEditingTradeId(null); }}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-300 relative group ${
                currentPage === 'history' ? 'text-zinc-50 bg-[#1a1a1a] border border-white/5' : 'text-zinc-400 hover:text-zinc-50 hover:bg-white/[0.02]'
              }`}
            >
              <History className="h-4 w-4 relative z-10" />
              <span className="font-medium text-sm relative z-10">History</span>
            </button>
            <button
              onClick={() => { setCurrentPage('review'); setEditingTradeId(null); }}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-300 relative group ${
                currentPage === 'review' ? 'text-zinc-50 bg-[#1a1a1a] border border-white/5' : 'text-zinc-400 hover:text-zinc-50 hover:bg-white/[0.02]'
              }`}
            >
              <CalendarDays className="h-4 w-4 relative z-10" />
              <span className="font-medium text-sm relative z-10">Weekly Review</span>
            </button>
          </nav>
          
          <div className="p-4 border-t border-white/5 flex items-start gap-4">
            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 flex-1">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2">
                PRO TIP
              </p>
              <p className="text-xs text-zinc-300 leading-relaxed">Stick to your plan. The market rewards discipline.</p>
            </div>
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-[#121212] border border-white/5 text-zinc-400 hover:text-zinc-50 transition-all flex-shrink-0"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl z-50 flex justify-around p-4 pb-safe">
          <button onClick={() => { setCurrentPage('dashboard'); setEditingTradeId(null); }} className={`p-3 rounded-xl transition-all ${currentPage === 'dashboard' ? 'text-emerald-500 bg-emerald-500/10 scale-110' : 'text-zinc-400 hover:text-zinc-300'}`}>
            <LayoutDashboard className="h-6 w-6" />
          </button>
          <button onClick={() => { setCurrentPage('new'); setEditingTradeId(null); }} className={`p-3 rounded-xl transition-all ${currentPage === 'new' ? 'text-emerald-500 bg-emerald-500/10 scale-110' : 'text-zinc-400 hover:text-zinc-300'}`}>
            <PlusCircle className="h-6 w-6" />
          </button>
          <button onClick={() => { setCurrentPage('history'); setEditingTradeId(null); }} className={`p-3 rounded-xl transition-all ${currentPage === 'history' ? 'text-emerald-500 bg-emerald-500/10 scale-110' : 'text-zinc-400 hover:text-zinc-300'}`}>
            <History className="h-6 w-6" />
          </button>
          <button onClick={() => { setCurrentPage('review'); setEditingTradeId(null); }} className={`p-3 rounded-xl transition-all ${currentPage === 'review' ? 'text-emerald-500 bg-emerald-500/10 scale-110' : 'text-zinc-400 hover:text-zinc-300'}`}>
            <CalendarDays className="h-6 w-6" />
          </button>
          <button onClick={toggleTheme} className="p-3 rounded-xl transition-all text-zinc-400 hover:text-emerald-500 hover:bg-emerald-500/10">
            {theme === 'dark' ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
          </button>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative bg-[#0a0a0a]">
          <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-emerald-500/5 via-emerald-500/[0.02] to-transparent pointer-events-none" />
          <div className="p-6 md:p-12 pb-32 md:pb-12 max-w-7xl mx-auto relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
