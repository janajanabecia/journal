import React, { useState, useEffect } from 'react';
import { useJournalStore } from '../store';
import { Trade, Session, TradeType, Trend, TradeResult } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { Button } from '../components/ui/Button';
import { AlertTriangle, Upload, Save, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NewTrade({ onSave, editingTradeId }: { onSave: () => void, editingTradeId?: string, key?: string }) {
  const { addTrade, updateTrade, trades } = useJournalStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState<Partial<Trade>>({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    pair: '',
    session: 'New York',
    tradeType: 'Buy',
    lotSize: 0.01,
    riskPercentage: 1,
    trend: 'Uptrend',
    keyLevels: '',
    newsEvents: '',
    strategy: '',
    entryReason: '',
    confluences: '',
    screenshotBefore: '',
    entryPrice: 0,
    stopLoss: 0,
    takeProfit: 0,
    riskRewardRatio: 0,
    emotionsBefore: '',
    followedPlan: true,
    hesitationFear: '',
    result: 'Pending',
    pips: 0,
    profit: 0,
    didRight: '',
    didWrong: '',
    followedRules: true,
    improveNextTime: '',
    keyLesson: '',
    screenshotAfter: '',
  });

  useEffect(() => {
    if (editingTradeId) {
      const tradeToEdit = trades.find(t => t.id === editingTradeId);
      if (tradeToEdit) {
        setFormData(tradeToEdit);
      }
    }
  }, [editingTradeId, trades]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    let parsedValue: any = value;
    if (type === 'number') {
      parsedValue = value === '' ? '' : parseFloat(value);
    } else if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
    }

    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
    
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'screenshotBefore' | 'screenshotAfter') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Compress to JPEG to save localStorage space
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setFormData((prev) => ({ ...prev, [field]: dataUrl }));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    
    // Reset input so the same file can be uploaded again if needed
    e.target.value = '';
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) newErrors.date = 'Date is required.';
    if (!formData.time) newErrors.time = 'Time is required.';
    if (!formData.pair || formData.pair.trim().length < 3) newErrors.pair = 'Pair must be at least 3 characters (e.g., EURUSD).';
    
    if (!formData.lotSize || formData.lotSize <= 0) newErrors.lotSize = 'Lot size must be greater than 0.';
    if (!formData.riskPercentage || formData.riskPercentage <= 0) newErrors.riskPercentage = 'Risk percentage must be greater than 0.';
    
    if (!formData.entryPrice || formData.entryPrice <= 0) newErrors.entryPrice = 'Entry price must be greater than 0.';
    if (!formData.stopLoss || formData.stopLoss <= 0) newErrors.stopLoss = 'Stop loss must be greater than 0.';
    if (!formData.takeProfit || formData.takeProfit <= 0) newErrors.takeProfit = 'Take profit must be greater than 0.';

    if (formData.entryPrice && formData.stopLoss && formData.takeProfit) {
      if (formData.tradeType === 'Buy') {
        if (formData.stopLoss >= formData.entryPrice) newErrors.stopLoss = 'For a Buy trade, Stop Loss must be below Entry Price.';
        if (formData.takeProfit <= formData.entryPrice) newErrors.takeProfit = 'For a Buy trade, Take Profit must be above Entry Price.';
      } else if (formData.tradeType === 'Sell') {
        if (formData.stopLoss <= formData.entryPrice) newErrors.stopLoss = 'For a Sell trade, Stop Loss must be above Entry Price.';
        if (formData.takeProfit >= formData.entryPrice) newErrors.takeProfit = 'For a Sell trade, Take Profit must be below Entry Price.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    
    if (editingTradeId) {
      updateTrade(editingTradeId, formData);
    } else {
      const newTrade: Trade = {
        ...(formData as Trade),
        id: uuidv4(),
      };
      addTrade(newTrade);
    }
    onSave();
  };

  const highImpactNewsTrade = React.useMemo(() => {
    const highImpactKeywords = ['cpi', 'nfp', 'fomc', 'pmi', 'gdp', 'rate', 'high impact', 'red folder', 'powell', 'ecb', 'boe'];
    
    return trades.find(t => 
      t.id !== editingTradeId && // Don't alert based on the trade currently being edited
      t.date === formData.date && 
      t.session === formData.session && 
      t.newsEvents && 
      highImpactKeywords.some(keyword => t.newsEvents.toLowerCase().includes(keyword))
    );
  }, [trades, formData.date, formData.session, editingTradeId]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 max-w-4xl mx-auto pb-12"
    >
      <h1 className="text-4xl font-bold tracking-tight text-zinc-50">{editingTradeId ? 'Edit Trade' : 'Log New Trade'}</h1>
      
      {highImpactNewsTrade && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-start space-x-4 shadow-lg"
        >
          <AlertTriangle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-base font-bold text-red-500">High-Impact News Alert ({formData.session} Session)</h3>
            <p className="text-sm text-red-400/90 mt-1 leading-relaxed">
              You previously noted high-impact news for this session today: <span className="font-semibold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">"{highImpactNewsTrade.newsEvents}"</span>. Manage your risk accordingly.
            </p>
          </div>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <motion.div variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }} initial="hidden" animate="visible" className="space-y-8">
        {/* 1. Trade Overview */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
          <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
            <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
              <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#00ff88]/20 text-[#00ff88] text-xs font-bold">1</span>
                Trade Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input type="date" id="date" name="date" value={formData.date} onChange={handleChange} className={errors.date ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.date && <p className="text-xs text-red-500">{errors.date}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input type="time" id="time" name="time" value={formData.time} onChange={handleChange} className={errors.time ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.time && <p className="text-xs text-red-500">{errors.time}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="pair">Pair (e.g. EURUSD)</Label>
              <Input type="text" id="pair" name="pair" value={formData.pair} onChange={handleChange} placeholder="EURUSD" className={errors.pair ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.pair && <p className="text-xs text-red-500">{errors.pair}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="session">Session</Label>
              <Select id="session" name="session" value={formData.session} onChange={handleChange}>
                <option value="Asia">Asia</option>
                <option value="London">London</option>
                <option value="New York">New York</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tradeType">Trade Type</Label>
              <Select id="tradeType" name="tradeType" value={formData.tradeType} onChange={handleChange}>
                <option value="Buy">Buy</option>
                <option value="Sell">Sell</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lotSize">Lot Size</Label>
              <Input type="number" step="0.01" id="lotSize" name="lotSize" value={formData.lotSize} onChange={handleChange} className={errors.lotSize ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.lotSize && <p className="text-xs text-red-500">{errors.lotSize}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="riskPercentage">Risk (% of account)</Label>
              <Input type="number" step="0.1" id="riskPercentage" name="riskPercentage" value={formData.riskPercentage} onChange={handleChange} className={errors.riskPercentage ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.riskPercentage && <p className="text-xs text-red-500">{errors.riskPercentage}</p>}
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 2. Market Context */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 text-xs font-bold">2</span>
              Market Context
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="trend">Overall Trend</Label>
              <Select id="trend" name="trend" value={formData.trend} onChange={handleChange}>
                <option value="Uptrend">Uptrend</option>
                <option value="Downtrend">Downtrend</option>
                <option value="Ranging">Ranging</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="keyLevels">Key Levels (Support/Resistance)</Label>
              <Input type="text" id="keyLevels" name="keyLevels" value={formData.keyLevels} onChange={handleChange} placeholder="e.g. Support at 1.0850" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newsEvents">News or Events affecting the market</Label>
              <Input type="text" id="newsEvents" name="newsEvents" value={formData.newsEvents} onChange={handleChange} placeholder="e.g. CPI Release at 8:30 AM" />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 3. Trade Setup */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-500/20 text-purple-500 text-xs font-bold">3</span>
              Trade Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 pt-6">
            <div className="space-y-2">
              <Label htmlFor="strategy">Strategy Used</Label>
              <Input type="text" id="strategy" name="strategy" value={formData.strategy} onChange={handleChange} placeholder="e.g. Break and Retest" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entryReason">Entry Reason (Why did I take this trade?)</Label>
              <Textarea id="entryReason" name="entryReason" value={formData.entryReason} onChange={handleChange} placeholder="Saw a strong rejection off the 4H support..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confluences">Confluences</Label>
              <Input type="text" id="confluences" name="confluences" value={formData.confluences} onChange={handleChange} placeholder="e.g. Trendline, EMA, Liquidity sweep" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="screenshotBefore">Screenshot Before Entry (URL or Upload)</Label>
              <div className="flex gap-2">
                <Input type="text" id="screenshotBefore" name="screenshotBefore" value={formData.screenshotBefore} onChange={handleChange} placeholder="https://..." className="flex-1" />
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'screenshotBefore')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    title="Upload Image"
                  />
                  <Button type="button" variant="outline" className="pointer-events-none whitespace-nowrap">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
              {formData.screenshotBefore && formData.screenshotBefore.startsWith('data:image') && (
                <div className="mt-2">
                  <img src={formData.screenshotBefore} alt="Screenshot Before" className="h-32 object-cover rounded-md border border-zinc-800" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 4. Execution */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-500/20 text-orange-500 text-xs font-bold">4</span>
              Execution
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="entryPrice">Entry Price</Label>
              <Input type="number" step="0.00001" id="entryPrice" name="entryPrice" value={formData.entryPrice} onChange={handleChange} className={errors.entryPrice ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.entryPrice && <p className="text-xs text-red-500">{errors.entryPrice}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="stopLoss">Stop Loss</Label>
              <Input type="number" step="0.00001" id="stopLoss" name="stopLoss" value={formData.stopLoss} onChange={handleChange} className={errors.stopLoss ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.stopLoss && <p className="text-xs text-red-500">{errors.stopLoss}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="takeProfit">Take Profit</Label>
              <Input type="number" step="0.00001" id="takeProfit" name="takeProfit" value={formData.takeProfit} onChange={handleChange} className={errors.takeProfit ? 'border-red-500 focus-visible:ring-red-500' : ''} />
              {errors.takeProfit && <p className="text-xs text-red-500">{errors.takeProfit}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="riskRewardRatio">Risk-to-Reward Ratio (1:X)</Label>
              <Input type="number" step="0.1" id="riskRewardRatio" name="riskRewardRatio" value={formData.riskRewardRatio} onChange={handleChange} placeholder="e.g. 2.5" />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 5. Emotions & Psychology */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-pink-500/20 text-pink-500 text-xs font-bold">5</span>
              Emotions & Psychology
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="emotionsBefore">How did I feel before entering?</Label>
              <Input type="text" id="emotionsBefore" name="emotionsBefore" value={formData.emotionsBefore} onChange={handleChange} placeholder="Calm, anxious, FOMO..." />
            </div>
            <div className="flex items-center space-x-2 pt-2">
              <input type="checkbox" id="followedPlan" name="followedPlan" checked={formData.followedPlan as boolean} onChange={handleChange} className="h-4 w-4 rounded border-zinc-800 bg-zinc-950 text-emerald-500 focus:ring-emerald-500" />
              <Label htmlFor="followedPlan">Did I follow my plan?</Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hesitationFear">Any hesitation, fear, or overconfidence?</Label>
              <Textarea id="hesitationFear" name="hesitationFear" value={formData.hesitationFear} onChange={handleChange} placeholder="Describe any psychological hurdles..." />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 6. Trade Outcome */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-500 text-xs font-bold">6</span>
              Trade Outcome
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="result">Result</Label>
              <Select id="result" name="result" value={formData.result} onChange={handleChange}>
                <option value="Pending">Pending</option>
                <option value="Win">Win</option>
                <option value="Loss">Loss</option>
                <option value="Break-even">Break-even</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pips">Pips Gained/Lost</Label>
              <Input type="number" step="0.1" id="pips" name="pips" value={formData.pips} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profit">Profit/Loss ($)</Label>
              <Input type="number" step="0.01" id="profit" name="profit" value={formData.profit} onChange={handleChange} />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 7. Post-Trade Reflection */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/20 text-teal-500 text-xs font-bold">7</span>
              Post-Trade Reflection
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="didRight">What did I do right?</Label>
              <Textarea id="didRight" name="didRight" value={formData.didRight} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="didWrong">What did I do wrong?</Label>
              <Textarea id="didWrong" name="didWrong" value={formData.didWrong} onChange={handleChange} />
            </div>
            <div className="flex items-center space-x-2 pt-2">
              <input type="checkbox" id="followedRules" name="followedRules" checked={formData.followedRules as boolean} onChange={handleChange} className="h-4 w-4 rounded border-zinc-800 bg-zinc-950 text-emerald-500 focus:ring-emerald-500" />
              <Label htmlFor="followedRules">Did I follow my rules?</Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="improveNextTime">What can I improve next time?</Label>
              <Textarea id="improveNextTime" name="improveNextTime" value={formData.improveNextTime} onChange={handleChange} />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 8. Lessons Learned */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 text-xs font-bold">8</span>
              Lessons Learned
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="keyLesson">1 Key Lesson from this trade</Label>
              <Textarea id="keyLesson" name="keyLesson" value={formData.keyLesson} onChange={handleChange} placeholder="The most important takeaway..." className="border-[#00ff88]/50 focus-visible:ring-[#00ff88]" />
            </div>
          </CardContent>
        </Card>
        </motion.div>

        {/* 9. Screenshot After Trade */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
        <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none overflow-hidden">
          <CardHeader className="border-b border-white/5 bg-[#1a1a1a] px-6 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-zinc-100">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-500 text-xs font-bold">9</span>
              Screenshot After Trade
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="screenshotAfter">Screenshot After Trade (URL or Upload)</Label>
              <div className="flex gap-2">
                <Input type="text" id="screenshotAfter" name="screenshotAfter" value={formData.screenshotAfter} onChange={handleChange} placeholder="https://..." className="flex-1" />
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'screenshotAfter')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    title="Upload Image"
                  />
                  <Button type="button" variant="outline" className="pointer-events-none whitespace-nowrap">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
              {formData.screenshotAfter && formData.screenshotAfter.startsWith('data:image') && (
                <div className="mt-2">
                  <img src={formData.screenshotAfter} alt="Screenshot After" className="h-32 object-cover rounded-md border border-zinc-800" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col items-end space-y-4 sticky bottom-6 z-10 bg-[#121212]/90 backdrop-blur-xl p-4 rounded-2xl border border-white/5 shadow-2xl"
        >
          {Object.keys(errors).length > 0 && (
            <p className="text-sm text-red-500 font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Please fix the errors above before saving.
            </p>
          )}
          <div className="flex space-x-4 w-full sm:w-auto">
            <Button type="button" variant="outline" onClick={() => onSave()} className="flex-1 sm:flex-none border-white/5 hover:bg-[#1a1a1a]">
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" className="flex-1 sm:flex-none bg-[#00ff88] hover:bg-[#00cc6a] text-black shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all hover:scale-105 active:scale-95">
              <Save className="h-4 w-4 mr-2" />
              {editingTradeId ? 'Update Trade' : 'Save Trade'}
            </Button>
          </div>
        </motion.div>
      </form>
    </motion.div>
  );
}
