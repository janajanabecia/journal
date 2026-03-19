import React, { useMemo } from 'react';
import { useJournalStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { TrendingUp, TrendingDown, Activity, DollarSign, Clock, Target, AlertTriangle, Lightbulb, AlertCircle } from 'lucide-react';
import { Session } from '../types';
import { motion } from 'framer-motion';
import {
  ComposedChart,
  Line,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function Dashboard() {
  const { trades } = useJournalStore();

  const totalTrades = trades.length;
  const winningTrades = trades.filter((t) => t.result === 'Win').length;
  const losingTrades = trades.filter((t) => t.result === 'Loss').length;
  const breakEvenTrades = trades.filter((t) => t.result === 'Break-even').length;
  
  const winRate = totalTrades > 0 ? Math.round((winningTrades / totalTrades) * 100) : 0;
  const winLossRatio = losingTrades > 0 ? (winningTrades / losingTrades).toFixed(2) : winningTrades > 0 ? winningTrades.toFixed(2) : '0.00';
  const totalProfit = trades.reduce((acc, t) => acc + (Number(t.profit) || 0), 0);
  const totalPips = trades.reduce((acc, t) => acc + (Number(t.pips) || 0), 0);

  const currentMonthProfit = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    return trades.reduce((acc, trade) => {
      if (!trade.date) return acc;
      const dateObj = new Date(trade.date);
      if (dateObj.getMonth() === currentMonth && dateObj.getFullYear() === currentYear) {
        return acc + (Number(trade.profit) || 0);
      }
      return acc;
    }, 0);
  }, [trades]);

  const winningTradesList = trades.filter((t) => t.result === 'Win');
  const losingTradesList = trades.filter((t) => t.result === 'Loss');
  const pendingTrades = trades.filter((t) => t.result === 'Pending').length;

  const avgWin = winningTradesList.length > 0 
    ? winningTradesList.reduce((acc, t) => acc + (Number(t.profit) || 0), 0) / winningTradesList.length 
    : 0;
  const avgLoss = losingTradesList.length > 0 
    ? losingTradesList.reduce((acc, t) => acc + (Number(t.profit) || 0), 0) / losingTradesList.length 
    : 0;

  const maxWin = winningTradesList.length > 0 
    ? Math.max(...winningTradesList.map(t => Number(t.profit) || 0)) 
    : 0;
  const maxLoss = losingTradesList.length > 0 
    ? Math.min(...losingTradesList.map(t => Number(t.profit) || 0)) 
    : 0;

  const currentSession = useMemo<Session>(() => {
    const utcHour = new Date().getUTCHours();
    if (utcHour >= 13 && utcHour < 22) return 'New York';
    if (utcHour >= 8 && utcHour < 16) return 'London';
    return 'Asia';
  }, []);

  const highImpactNewsTrade = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    const highImpactKeywords = ['cpi', 'nfp', 'fomc', 'pmi', 'gdp', 'rate', 'high impact', 'red folder', 'powell', 'ecb', 'boe'];
    
    return trades.find(t => 
      t.date === today && 
      t.session === currentSession && 
      t.newsEvents && 
      highImpactKeywords.some(keyword => t.newsEvents.toLowerCase().includes(keyword))
    );
  }, [trades, currentSession]);

  const chartData = useMemo(() => {
    const tradesByDate = trades.reduce((acc, trade) => {
      const date = trade.date;
      if (!acc[date]) {
        acc[date] = { date, totalTrades: 0, winningTrades: 0, profit: 0 };
      }
      acc[date].totalTrades += 1;
      if (trade.result === 'Win') {
        acc[date].winningTrades += 1;
      }
      acc[date].profit += Number(trade.profit) || 0;
      return acc;
    }, {} as Record<string, { date: string; totalTrades: number; winningTrades: number; profit: number }>);

    let cumulativeProfit = 0;
    return (Object.values(tradesByDate) as Array<{ date: string; totalTrades: number; winningTrades: number; profit: number }>)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(day => {
        cumulativeProfit += day.profit;
        return {
          date: new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          profit: parseFloat(day.profit.toFixed(2)),
          cumulativeProfit: parseFloat(cumulativeProfit.toFixed(2)),
          winRate: Math.round((day.winningTrades / day.totalTrades) * 100)
        };
      });
  }, [trades]);

  const monthlyChartData = useMemo(() => {
    const tradesByMonth = trades.reduce((acc, trade) => {
      if (!trade.date) return acc;
      const dateObj = new Date(trade.date);
      const monthYear = dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
      if (!acc[monthYear]) {
        acc[monthYear] = { month: monthYear, profit: 0, totalTrades: 0, winningTrades: 0, dateObj };
      }
      acc[monthYear].totalTrades += 1;
      if (trade.result === 'Win') {
        acc[monthYear].winningTrades += 1;
      }
      acc[monthYear].profit += Number(trade.profit) || 0;
      return acc;
    }, {} as Record<string, { month: string; profit: number; totalTrades: number; winningTrades: number; dateObj: Date }>);

    return (Object.values(tradesByMonth) as { month: string; profit: number; totalTrades: number; winningTrades: number; dateObj: Date }[])
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
      .map(monthData => ({
        month: monthData.month,
        profit: parseFloat(monthData.profit.toFixed(2)),
        winRate: monthData.totalTrades > 0 ? Math.round((monthData.winningTrades / monthData.totalTrades) * 100) : 0
      }));
  }, [trades]);

  const insights = useMemo(() => {
    if (trades.length === 0) return null;

    // Session Profitability
    const sessionProfits = trades.reduce((acc, t) => {
      acc[t.session] = (acc[t.session] || 0) + (Number(t.profit) || 0);
      return acc;
    }, {} as Record<string, number>);
    const bestSession = Object.entries(sessionProfits).sort((a, b) => (b[1] as number) - (a[1] as number))[0];

    // Trade Type Profitability
    const typeProfits = trades.reduce((acc, t) => {
      acc[t.tradeType] = (acc[t.tradeType] || 0) + (Number(t.profit) || 0);
      return acc;
    }, {} as Record<string, number>);
    const bestType = Object.entries(typeProfits).sort((a, b) => (b[1] as number) - (a[1] as number))[0];

    // Strategy Profitability
    const strategyProfits = trades.reduce((acc, t) => {
      if (t.strategy) {
        acc[t.strategy] = (acc[t.strategy] || 0) + (Number(t.profit) || 0);
      }
      return acc;
    }, {} as Record<string, number>);
    const bestStrategy = Object.entries(strategyProfits).sort((a, b) => (b[1] as number) - (a[1] as number))[0];

    // Common Mistakes
    const mistakesCount = trades.reduce((acc, t) => {
      if (t.didWrong && t.didWrong.trim().length > 0) {
        const mistake = t.didWrong.trim().toLowerCase();
        acc[mistake] = (acc[mistake] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    const topMistakes = Object.entries(mistakesCount)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 3)
      .map(([mistake]) => mistake);

    return {
      bestSession,
      bestType,
      bestStrategy,
      topMistakes
    };
  }, [trades]);

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Dashboard</h1>
      </motion.div>
      
      {highImpactNewsTrade && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-start space-x-4 shadow-lg shadow-red-500/5"
        >
          <div className="bg-red-500/20 p-2 rounded-xl">
            <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-red-500">High-Impact News Alert ({currentSession} Session)</h3>
            <p className="text-sm text-red-400/90 mt-1">
              You have noted high-impact news for the current session: <span className="font-bold text-red-400">"{highImpactNewsTrade.newsEvents}"</span>. Manage your risk accordingly.
            </p>
          </div>
        </motion.div>
      )}

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1
            }
          }
        }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-2"
      >
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <Card className="h-full border-white/5 bg-[#121212] hover:bg-white/[0.02] transition-colors rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Total Profit</CardTitle>
              <DollarSign className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className={`text-[32px] font-mono font-bold tracking-tight ${totalProfit >= 0 ? 'text-[#00ff88]' : 'text-red-500'}`}>
                ${totalProfit.toFixed(2)}
              </div>
              <p className="text-xs text-zinc-400 mt-1">Total P/L across all trades</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <Card className="h-full border-white/5 bg-[#121212] hover:bg-white/[0.02] transition-colors rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Win Rate</CardTitle>
              <Activity className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="flex items-baseline gap-2">
                <div className="text-[32px] font-mono font-bold tracking-tight text-zinc-50">{winRate}%</div>
                <div className="text-sm font-mono text-zinc-400">({winLossRatio} W/L)</div>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{winningTrades} wins, {losingTrades} losses</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <Card className="h-full border-white/5 bg-[#121212] hover:bg-white/[0.02] transition-colors rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Total Pips</CardTitle>
              <TrendingUp className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className={`text-[32px] font-mono font-bold tracking-tight ${totalPips >= 0 ? 'text-[#00ff88]' : 'text-red-500'}`}>
                {totalPips > 0 ? '' : ''}{totalPips.toFixed(1)}
              </div>
              <p className="text-xs text-zinc-400 mt-1">Net pips captured</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <Card className="h-full border-white/5 bg-[#121212] hover:bg-white/[0.02] transition-colors rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Total Trades</CardTitle>
              <TrendingDown className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="text-[32px] font-mono font-bold tracking-tight text-zinc-50">{totalTrades}</div>
              <p className="text-xs text-zinc-400 mt-1">{breakEvenTrades} break-even</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
              delayChildren: 0.2
            }
          }
        }}
        className="grid gap-4 md:grid-cols-3"
      >
        <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}>
          <Card className="h-full border-white/5 bg-[#121212] rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Average Win / Loss</CardTitle>
              <Target className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="flex items-center justify-between mt-2">
                <div>
                  <p className="text-xs text-zinc-400 mb-1">Avg Win</p>
                  <div className="text-xl font-mono font-bold text-[#00ff88]">+{avgWin.toFixed(2)}</div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400 mb-1">Avg Loss</p>
                  <div className="text-xl font-mono font-bold text-red-500">-{Math.abs(avgLoss).toFixed(2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}>
          <Card className="h-full border-white/5 bg-[#121212] rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Largest Win / Loss</CardTitle>
              <Activity className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="flex items-center justify-between mt-2">
                <div>
                  <p className="text-xs text-zinc-400 mb-1">Max Win</p>
                  <div className="text-xl font-mono font-bold text-[#00ff88]">+{maxWin.toFixed(2)}</div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400 mb-1">Max Loss</p>
                  <div className="text-xl font-mono font-bold text-red-500">-{Math.abs(maxLoss).toFixed(2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}>
          <Card className="h-full border-white/5 bg-[#121212] rounded-2xl shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
              <CardTitle className="text-sm font-medium text-zinc-100">Pending Trades</CardTitle>
              <Clock className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="text-[32px] font-mono font-bold tracking-tight text-zinc-50 mt-1">{pendingTrades}</div>
              <p className="text-xs text-zinc-400 mt-1">Awaiting outcome</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-7"
      >
        <Card className="col-span-4 lg:col-span-4 border-white/5 bg-[#121212] rounded-2xl shadow-none">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-zinc-100">Cumulative P/L Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-80 px-6 pb-6">
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-zinc-400">No data to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#f4f4f5' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="cumulativeProfit" name="Cumulative P/L ($)" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.cumulativeProfit >= 0 ? '#00ff88' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-3 border-white/5 bg-[#121212] rounded-2xl shadow-none">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-zinc-100">Daily Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-80 px-6 pb-6">
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-zinc-400">No data to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <YAxis yAxisId="right" orientation="right" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#f4f4f5' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar yAxisId="left" dataKey="profit" name="Daily Profit ($)" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#00ff88' : '#ef4444'} />
                    ))}
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="winRate" name="Win Rate (%)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-7 border-white/5 bg-[#121212] rounded-2xl shadow-none">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-zinc-100">Monthly Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-80 px-6 pb-6">
            {monthlyChartData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-zinc-400">No data to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="month" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <YAxis yAxisId="right" orientation="right" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#f4f4f5' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar yAxisId="left" dataKey="profit" name="Monthly Profit ($)" radius={[4, 4, 0, 0]}>
                    {monthlyChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#00ff88' : '#ef4444'} />
                    ))}
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="winRate" name="Win Rate (%)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {insights && (
          <Card className="col-span-4 lg:col-span-7 bg-[#121212] border-white/5 rounded-2xl shadow-none">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="flex items-center gap-3 text-zinc-100">
                <div className="p-2 bg-white/5 rounded-lg">
                  <Lightbulb className="h-5 w-5 text-zinc-400" />
                </div>
                Trading Patterns & Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5 pb-2">Profitability Drivers</h4>
                  <ul className="space-y-4">
                    {insights.bestSession && (
                      <li className="flex justify-between items-center bg-[#1a1a1a] p-3 rounded-xl border border-white/5">
                        <span className="text-sm text-zinc-400 font-medium">Best Session</span>
                        <div className="text-right">
                          <span className="font-bold text-zinc-50 block">{insights.bestSession[0]}</span>
                          <span className={`text-xs font-mono font-bold ${insights.bestSession[1] >= 0 ? 'text-[#00ff88]' : 'text-red-500'}`}>${insights.bestSession[1].toFixed(2)}</span>
                        </div>
                      </li>
                    )}
                    {insights.bestType && (
                      <li className="flex justify-between items-center bg-[#1a1a1a] p-3 rounded-xl border border-white/5">
                        <span className="text-sm text-zinc-400 font-medium">Best Trade Type</span>
                        <div className="text-right">
                          <span className="font-bold text-zinc-50 block">{insights.bestType[0]}</span>
                          <span className={`text-xs font-mono font-bold ${insights.bestType[1] >= 0 ? 'text-[#00ff88]' : 'text-red-500'}`}>${insights.bestType[1].toFixed(2)}</span>
                        </div>
                      </li>
                    )}
                    {insights.bestStrategy && (
                      <li className="flex justify-between items-center bg-[#1a1a1a] p-3 rounded-xl border border-white/5">
                        <span className="text-sm text-zinc-400 font-medium">Best Strategy</span>
                        <div className="text-right">
                          <span className="font-bold text-zinc-50 block">{insights.bestStrategy[0]}</span>
                          <span className={`text-xs font-mono font-bold ${insights.bestStrategy[1] >= 0 ? 'text-[#00ff88]' : 'text-red-500'}`}>${insights.bestStrategy[1].toFixed(2)}</span>
                        </div>
                      </li>
                    )}
                  </ul>
                </div>
                
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5 pb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-400" />
                    Common Mistakes to Avoid
                  </h4>
                  {insights.topMistakes.length > 0 ? (
                    <ul className="space-y-3">
                      {insights.topMistakes.map((mistake, i) => (
                        <li key={i} className="flex items-start gap-3 bg-red-500/5 p-3 rounded-xl border border-red-500/10">
                          <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-red-400">{i + 1}</span>
                          </div>
                          <span className="text-sm text-zinc-300 capitalize leading-relaxed">{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 text-center">
                      <p className="text-sm text-zinc-500 italic">Not enough data to identify common mistakes yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="col-span-4 lg:col-span-7 border-white/5 bg-[#121212] rounded-2xl shadow-none">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-zinc-100">Recent Trades</CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            {trades.length === 0 ? (
              <p className="text-sm text-zinc-400">No trades logged yet.</p>
            ) : (
              <div className="space-y-4">
                {trades.slice(0, 5).map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between bg-[#1a1a1a] p-4 rounded-xl border border-white/5 hover:bg-[#222] transition-colors">
                    <div className="space-y-1">
                      <p className="text-base font-bold leading-none text-zinc-50 flex items-center gap-2">
                        {trade.pair} 
                        <span className="text-zinc-400 font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/10 border border-white/10">{trade.tradeType}</span>
                      </p>
                      <p className="text-xs text-zinc-500 font-mono font-medium">{trade.date} - {trade.time}</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-mono font-bold ${trade.result === 'Win' ? 'text-[#00ff88]' : trade.result === 'Loss' ? 'text-red-500' : 'text-zinc-400'}`}>
                        {trade.result === 'Win' ? '+' : trade.result === 'Loss' ? '-' : ''}${Math.abs(Number(trade.profit) || 0).toFixed(2)}
                      </div>
                      <div className={`text-xs font-mono font-bold ${trade.result === 'Win' ? 'text-[#00ff88]/70' : trade.result === 'Loss' ? 'text-red-500/70' : 'text-zinc-500'}`}>
                        {trade.result === 'Win' ? '+' : trade.result === 'Loss' ? '-' : ''}{Math.abs(Number(trade.pips) || 0).toFixed(1)} pips
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
