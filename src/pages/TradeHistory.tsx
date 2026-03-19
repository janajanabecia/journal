import React, { useState } from 'react';
import { useJournalStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Textarea } from '../components/ui/Textarea';
import { Trade } from '../types';
import { Trash2, ChevronDown, ChevronUp, Pencil, X, Search, Download, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TradeHistory({ onEdit }: { onEdit?: (id: string) => void, key?: string }) {
  const { trades, deleteTrade, updateTrade } = useJournalStore();
  const [expandedTradeId, setExpandedTradeId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const toggleExpand = (id: string) => {
    setExpandedTradeId(expandedTradeId === id ? null : id);
  };

  const filteredTrades = trades.filter((trade) => {
    let dateMatch = true;
    if (startDate || endDate) {
      const tradeDate = new Date(trade.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end) {
        dateMatch = tradeDate >= start && tradeDate <= end;
      } else if (start) {
        dateMatch = tradeDate >= start;
      } else if (end) {
        dateMatch = tradeDate <= end;
      }
    }

    let searchMatch = true;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      searchMatch = 
        trade.pair.toLowerCase().includes(query) ||
        (trade.strategy && trade.strategy.toLowerCase().includes(query)) ||
        (trade.keyLesson && trade.keyLesson.toLowerCase().includes(query)) ||
        (trade.confluences && trade.confluences.toLowerCase().includes(query)) ||
        (trade.didRight && trade.didRight.toLowerCase().includes(query)) ||
        (trade.didWrong && trade.didWrong.toLowerCase().includes(query));
    }

    return dateMatch && searchMatch;
  });

  const exportToCSV = () => {
    if (filteredTrades.length === 0) return;

    // Define the headers based on the Trade interface
    const headers = [
      'Date', 'Time', 'Pair', 'Session', 'Type', 'Lot Size', 'Risk %',
      'Trend', 'Key Levels', 'News/Events', 'Strategy', 'Entry Reason', 'Confluences',
      'Entry Price', 'Stop Loss', 'Take Profit', 'R:R',
      'Emotions Before', 'Followed Plan', 'Hesitation/Fear',
      'Result', 'Pips', 'Profit ($)',
      'Did Right', 'Did Wrong', 'Followed Rules', 'Improve Next Time', 'Key Lesson'
    ];

    // Map the filtered trades to CSV rows
    const csvRows = filteredTrades.map(t => {
      return [
        t.date, t.time, t.pair, t.session, t.tradeType, t.lotSize, t.riskPercentage,
        t.trend, t.keyLevels, t.newsEvents, t.strategy, t.entryReason, t.confluences,
        t.entryPrice, t.stopLoss, t.takeProfit, t.riskRewardRatio,
        t.emotionsBefore, t.followedPlan ? 'Yes' : 'No', t.hesitationFear,
        t.result, t.pips, t.profit,
        t.didRight, t.didWrong, t.followedRules ? 'Yes' : 'No', t.improveNextTime, t.keyLesson
      ].map(value => {
        // Escape quotes and wrap in quotes to handle commas in text
        const stringValue = String(value || '');
        return `"${stringValue.replace(/"/g, '""')}"`;
      }).join(',');
    });

    // Combine headers and rows
    const csvContent = [headers.join(','), ...csvRows].join('\n');

    // Create a Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `trade_history_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Trade History</h1>
        {filteredTrades.length > 0 && (
          <Button 
            onClick={exportToCSV} 
            variant="outline" 
            className="flex items-center gap-2 border-white/5 hover:bg-[#1a1a1a] bg-[#121212] transition-all hover:scale-105 active:scale-95"
          >
            <Download className="h-4 w-4" />
            Export to CSV
          </Button>
        )}
      </motion.div>
      
      {trades.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row gap-4 items-end bg-[#121212] p-5 rounded-2xl border border-white/5 shadow-none"
        >
          <div className="space-y-2 w-full md:w-auto flex-1">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                type="text"
                id="search"
                placeholder="Search pair, strategy, keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-2 w-full md:w-auto">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-2 w-full md:w-auto">
            <Label htmlFor="endDate">End Date</Label>
            <Input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(startDate || endDate || searchQuery) && (
            <Button
              variant="secondary"
              onClick={() => { setStartDate(''); setEndDate(''); setSearchQuery(''); }}
              className="flex items-center gap-2 text-zinc-300 hover:text-zinc-50"
            >
              <X className="h-4 w-4" />
              Clear All Filters
            </Button>
          )}
        </motion.div>
      )}

      {trades.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none">
            <CardContent className="flex flex-col items-center justify-center h-64 text-zinc-400">
              <p>No trades logged yet.</p>
              <p className="text-sm mt-2">Go to "New Trade" to log your first trade.</p>
            </CardContent>
          </Card>
        </motion.div>
      ) : filteredTrades.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none">
            <CardContent className="flex flex-col items-center justify-center h-64 text-zinc-400">
              <p>No trades found matching your filters.</p>
              <Button variant="outline" onClick={() => { setStartDate(''); setEndDate(''); setSearchQuery(''); }} className="mt-4 flex items-center gap-2">
                <X className="h-4 w-4" />
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.05
              }
            }
          }}
          className="space-y-4"
        >
          {filteredTrades.map((trade) => (
            <motion.div key={trade.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
              <Card className="overflow-hidden border-white/5 bg-[#121212] rounded-2xl shadow-none hover:bg-[#1a1a1a] transition-colors">
                <div 
                  className="flex items-center justify-between p-5 cursor-pointer"
                  onClick={() => toggleExpand(trade.id)}
                >
                <div className="flex items-center space-x-4 flex-1">
                  <div className={`w-2 h-12 rounded-full flex-shrink-0 ${trade.result === 'Win' ? 'bg-[#00ff88]' : trade.result === 'Loss' ? 'bg-red-500' : trade.result === 'Break-even' ? 'bg-yellow-500' : 'bg-zinc-500 shadow-[0_0_10px_rgba(0,255,136,0.2)]'}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between w-full">
                      <h3 className="text-lg font-bold text-zinc-50 flex items-center gap-2">
                        {trade.pair} 
                        <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300">
                          {trade.tradeType}
                        </span>
                      </h3>
                      {/* Mobile P/L & Pips */}
                      <div className="md:hidden flex items-center gap-3 text-right">
                        <p className={`font-mono text-sm font-bold ${trade.result === 'Win' ? 'text-[#00ff88]' : trade.result === 'Loss' ? 'text-red-500' : 'text-zinc-50'}`}>
                          ${Number(trade.profit || 0).toFixed(2)}
                        </p>
                        <p className={`font-mono text-xs font-bold ${trade.result === 'Win' ? 'text-[#00ff88]' : trade.result === 'Loss' ? 'text-red-500' : 'text-zinc-50'}`}>
                          {Number(trade.pips || 0).toFixed(1)}p
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 font-mono flex items-center gap-2">
                      {trade.date} • {trade.time} • <span className="font-sans">{trade.session}</span>
                      {trade.notes && trade.notes.trim() !== '' && (
                        <span title={trade.notes}>
                          <MessageSquare className="h-3.5 w-3.5 text-blue-400 inline-block ml-1" />
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 md:space-x-6 ml-2">
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-0.5">P/L</p>
                    <p className={`font-mono text-xl font-bold ${trade.result === 'Win' ? 'text-[#00ff88]' : trade.result === 'Loss' ? 'text-red-500' : 'text-zinc-50'}`}>
                      ${Number(trade.profit || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-0.5">Pips</p>
                    <p className={`font-mono text-xl font-bold ${trade.result === 'Win' ? 'text-[#00ff88]' : trade.result === 'Loss' ? 'text-red-500' : 'text-zinc-50'}`}>
                      {Number(trade.pips || 0).toFixed(1)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {onEdit && (
                      <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onEdit(trade.id); }} className="text-zinc-500 hover:text-[#00ff88] hover:bg-[#00ff88]/10 h-8 w-8 md:h-10 md:w-10 transition-colors">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); deleteTrade(trade.id); }} className="text-zinc-500 hover:text-red-500 hover:bg-red-500/10 h-8 w-8 md:h-10 md:w-10 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="ml-1 md:ml-2">
                      <motion.div animate={{ rotate: expandedTradeId === trade.id ? 180 : 0 }} transition={{ duration: 0.3 }}>
                        <ChevronDown className="h-5 w-5 text-zinc-400" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedTradeId === trade.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-white/5 bg-[#1a1a1a] p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Setup & Context</h4>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Trend:</span> {trade.trend}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Strategy:</span> {trade.strategy || 'N/A'}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Confluences:</span> {trade.confluences || 'N/A'}</p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Execution</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-[#121212] p-2 rounded-lg border border-white/5">
                          <span className="text-zinc-500 block text-[10px] uppercase tracking-wider mb-0.5">Entry</span>
                          <span className="font-mono text-zinc-100">{trade.entryPrice}</span>
                        </div>
                        <div className="bg-[#121212] p-2 rounded-lg border border-white/5">
                          <span className="text-zinc-500 block text-[10px] uppercase tracking-wider mb-0.5">SL</span>
                          <span className="font-mono text-zinc-100">{trade.stopLoss}</span>
                        </div>
                        <div className="bg-[#121212] p-2 rounded-lg border border-white/5">
                          <span className="text-zinc-500 block text-[10px] uppercase tracking-wider mb-0.5">TP</span>
                          <span className="font-mono text-zinc-100">{trade.takeProfit}</span>
                        </div>
                        <div className="bg-[#121212] p-2 rounded-lg border border-white/5">
                          <span className="text-zinc-500 block text-[10px] uppercase tracking-wider mb-0.5">RR</span>
                          <span className="font-mono text-zinc-100">1:{trade.riskRewardRatio || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Psychology</h4>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Followed Plan:</span> {trade.followedPlan ? 'Yes' : 'No'}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Emotions:</span> {trade.emotionsBefore || 'N/A'}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Hesitation/Fear:</span> {trade.hesitationFear || 'N/A'}</p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Reflection</h4>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Followed Rules:</span> {trade.followedRules ? 'Yes' : 'No'}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Did Right:</span> {trade.didRight || 'N/A'}</p>
                      <p className="text-sm text-zinc-300"><span className="text-zinc-500">Did Wrong:</span> {trade.didWrong || 'N/A'}</p>
                    </div>
                  </div>

                      <div className="space-y-6 lg:col-span-1 md:col-span-2">
                        <div className="bg-[#00ff88]/5 border border-[#00ff88]/20 rounded-2xl p-5 shadow-none">
                          <h4 className="text-[10px] font-bold text-[#00ff88] uppercase tracking-widest mb-2 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]"></span>
                            Key Lesson
                          </h4>
                          <p className="text-sm text-[#00ff88]/90 italic leading-relaxed">"{trade.keyLesson || 'No lesson recorded.'}"</p>
                        </div>

                        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-5 shadow-none">
                          <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <MessageSquare className="h-3.5 w-3.5" />
                            Persistent Notes
                          </h4>
                          <Textarea 
                            defaultValue={trade.notes || ''} 
                            onBlur={(e) => updateTrade(trade.id, { ...trade, notes: e.target.value })}
                            placeholder="Add a quick note about this trade..."
                            className="min-h-[100px] text-sm bg-[#121212] border-blue-500/20 focus-visible:ring-blue-500/50 resize-y rounded-xl"
                          />
                        </div>
                        
                        <div className="flex flex-col space-y-6">
                      {trade.screenshotBefore && (
                        <div>
                          <span className="text-xs text-zinc-500 uppercase tracking-wider font-bold mb-2 block">Before Screenshot</span>
                          {trade.screenshotBefore.startsWith('data:image') ? (
                            <img src={trade.screenshotBefore} alt="Before" className="max-w-full h-auto rounded-md border border-zinc-800 max-h-48 object-contain" />
                          ) : (
                            <a href={trade.screenshotBefore} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">View Before Screenshot</a>
                          )}
                        </div>
                      )}
                      {trade.screenshotAfter && (
                        <div>
                          <span className="text-xs text-zinc-500 uppercase tracking-wider font-bold mb-2 block">After Screenshot</span>
                          {trade.screenshotAfter.startsWith('data:image') ? (
                            <img src={trade.screenshotAfter} alt="After" className="max-w-full h-auto rounded-md border border-zinc-800 max-h-48 object-contain" />
                          ) : (
                            <a href={trade.screenshotAfter} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">View After Screenshot</a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    ))}
        </motion.div>
      )}
    </div>
  );
}
