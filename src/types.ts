export type Session = 'Asia' | 'London' | 'New York';
export type TradeType = 'Buy' | 'Sell';
export type Trend = 'Uptrend' | 'Downtrend' | 'Ranging';
export type TradeResult = 'Win' | 'Loss' | 'Break-even' | 'Pending';

export interface Trade {
  id: string;
  // 1. Trade Overview
  date: string;
  time: string;
  pair: string;
  session: Session;
  tradeType: TradeType;
  lotSize: number;
  riskPercentage: number;
  
  // 2. Market Context
  trend: Trend;
  keyLevels: string;
  newsEvents: string;
  
  // 3. Trade Setup
  strategy: string;
  entryReason: string;
  confluences: string;
  screenshotBefore: string;
  
  // 4. Execution
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  
  // 5. Emotions & Psychology
  emotionsBefore: string;
  followedPlan: boolean;
  hesitationFear: string;
  
  // 6. Trade Outcome
  result: TradeResult;
  pips: number;
  profit: number;
  
  // 7. Post-Trade Reflection
  didRight: string;
  didWrong: string;
  followedRules: boolean;
  improveNextTime: string;
  
  // 8. Lessons Learned
  keyLesson: string;
  
  // 9. Screenshot After Trade
  screenshotAfter: string;

  // 10. Persistent Notes
  notes?: string;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  repeatingPattern: string;
  profitableSetups: string;
  costlyMistakes: string;
}
