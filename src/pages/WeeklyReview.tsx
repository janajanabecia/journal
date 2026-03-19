import React, { useState } from 'react';
import { useJournalStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Textarea } from '../components/ui/Textarea';
import { WeeklyReview as WeeklyReviewType } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, Plus, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WeeklyReview() {
  const { reviews, addReview, deleteReview } = useJournalStore();
  const [isAdding, setIsAdding] = useState(false);
  
  const [formData, setFormData] = useState<Partial<WeeklyReviewType>>({
    weekStartDate: '',
    weekEndDate: '',
    repeatingPattern: '',
    profitableSetups: '',
    costlyMistakes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReview: WeeklyReviewType = {
      ...(formData as WeeklyReviewType),
      id: uuidv4(),
    };
    addReview(newReview);
    setIsAdding(false);
    setFormData({
      weekStartDate: '',
      weekEndDate: '',
      repeatingPattern: '',
      profitableSetups: '',
      costlyMistakes: '',
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Weekly Review</h1>
        {!isAdding && (
          <Button 
            onClick={() => setIsAdding(true)} 
            className="bg-[#00ff88] hover:bg-[#00cc6a] text-black shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Review
          </Button>
        )}
      </motion.div>

      <AnimatePresence mode="wait">
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <Card className="border-[#00ff88]/20 bg-[#121212] rounded-2xl shadow-none">
              <CardHeader className="border-b border-[#00ff88]/10 bg-[#1a1a1a] px-6 py-4">
                <CardTitle className="text-[#00ff88] flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Log Weekly Review
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weekStartDate">Week Start Date</Label>
                  <Input type="date" id="weekStartDate" name="weekStartDate" value={formData.weekStartDate} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weekEndDate">Week End Date</Label>
                  <Input type="date" id="weekEndDate" name="weekEndDate" value={formData.weekEndDate} onChange={handleChange} required />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="repeatingPattern">What pattern do I keep repeating?</Label>
                <Textarea id="repeatingPattern" name="repeatingPattern" value={formData.repeatingPattern} onChange={handleChange} required placeholder="e.g. Entering too early before the candle closes..." />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="profitableSetups">Which setups are most profitable?</Label>
                <Textarea id="profitableSetups" name="profitableSetups" value={formData.profitableSetups} onChange={handleChange} required placeholder="e.g. Break and retest on the 1H timeframe during London session..." />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="costlyMistakes">What mistakes cost me the most?</Label>
                <Textarea id="costlyMistakes" name="costlyMistakes" value={formData.costlyMistakes} onChange={handleChange} required placeholder="e.g. Moving my stop loss wider when the trade went against me..." />
              </div>

                  <div className="flex justify-end space-x-4 pt-4 border-t border-white/5">
                    <Button type="button" variant="ghost" onClick={() => setIsAdding(false)} className="hover:bg-[#1a1a1a]">Cancel</Button>
                    <Button type="submit" className="bg-[#00ff88] hover:bg-[#00cc6a] text-black shadow-[0_0_15px_rgba(0,255,136,0.4)]">Save Review</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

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
        className="space-y-6"
      >
        {reviews.length === 0 && !isAdding ? (
          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
            <Card className="border-white/5 bg-[#121212] rounded-2xl shadow-none">
              <CardContent className="flex flex-col items-center justify-center h-64 text-zinc-400">
                <Calendar className="h-12 w-12 text-zinc-600 mb-4 opacity-50" />
                <p className="text-lg">No weekly reviews logged yet.</p>
                <p className="text-sm mt-2 opacity-70">Take time at the end of each week to reflect on your trades.</p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          reviews.map((review) => (
            <motion.div key={review.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
              <Card className="relative overflow-hidden border-white/5 bg-[#121212] rounded-2xl shadow-none hover:bg-[#1a1a1a] transition-colors group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => deleteReview(review.id)} className="text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardHeader className="border-b border-white/5 bg-black/20">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-emerald-500" />
                    Week of {review.weekStartDate} to {review.weekEndDate}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      Repeating Patterns
                    </h4>
                    <p className="text-sm text-zinc-300 leading-relaxed">{review.repeatingPattern}</p>
                  </div>
                  <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                    <h4 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Most Profitable Setups
                    </h4>
                    <p className="text-sm text-emerald-100/90 leading-relaxed">{review.profitableSetups}</p>
                  </div>
                  <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                    <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                      Costliest Mistakes
                    </h4>
                    <p className="text-sm text-red-100/90 leading-relaxed">{review.costlyMistakes}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
