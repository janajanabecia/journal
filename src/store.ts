import { useState, useEffect } from 'react';
import { Trade, WeeklyReview } from './types';

export function useJournalStore() {
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('forex_trades');
    return saved ? JSON.parse(saved) : [];
  });

  const [reviews, setReviews] = useState<WeeklyReview[]>(() => {
    const saved = localStorage.getItem('forex_reviews');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('forex_trades', JSON.stringify(trades));
  }, [trades]);

  useEffect(() => {
    localStorage.setItem('forex_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const addTrade = (trade: Trade) => {
    setTrades((prev) => [trade, ...prev]);
  };

  const updateTrade = (id: string, updatedTrade: Partial<Trade>) => {
    setTrades((prev) =>
      prev.map((trade) => (trade.id === id ? { ...trade, ...updatedTrade } : trade))
    );
  };

  const deleteTrade = (id: string) => {
    setTrades((prev) => prev.filter((trade) => trade.id !== id));
  };

  const addReview = (review: WeeklyReview) => {
    setReviews((prev) => [review, ...prev]);
  };

  const updateReview = (id: string, updatedReview: Partial<WeeklyReview>) => {
    setReviews((prev) =>
      prev.map((review) => (review.id === id ? { ...review, ...updatedReview } : review))
    );
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((review) => review.id !== id));
  };

  return {
    trades,
    addTrade,
    updateTrade,
    deleteTrade,
    reviews,
    addReview,
    updateReview,
    deleteReview,
  };
}
