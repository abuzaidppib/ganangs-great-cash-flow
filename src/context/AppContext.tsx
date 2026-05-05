import React, { createContext, useContext, useState, useCallback } from 'react';

// ── Types ──────────────────────────────────────────────────────────────
export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: string;
  type: 'expense' | 'income';
  subtype?: 'salary' | 'kos' | 'tofu' | 'other';
}

export interface BudgetCategory {
  id: string;
  name: string;
  monthlyLimit: number;
  halfMonthLimit: number;
  color: string;
}

export interface TofuStock {
  baru: { besar: number; putih: number; kuning: number };
  lama: { besar: number; putih: number; kuning: number };
  rusak: { besar: number; putih: number; kuning: number };
}

export interface TofuBuyer {
  id: string;
  name: string;
  type: 'beli_putus' | 'kongsinyasi';
  hargaBesar: number;
  hargaPutih: number;
  hargaKuning: number;
}

export interface KosRental {
  id: string;
  tenant: string;
  room: string;
  monthlyRent: number;
  payments: { month: string; amountPaid: number; status: 'paid' | 'partial' | 'unpaid' }[];
}

export interface PersonalDebt {
  id: string;
  name: string;
  direction: 'owe' | 'owed'; // 'owe' = saya yang berhutang, 'owed' = orang berhutang ke saya
  amount: number;
  description: string;
  date: string;
  settled: boolean;
}

export type BudgetPeriod = '1month' | 'halfmonth';

// ── Default Data ────────────────────────────────────────────────────────
const today = new Date().toISOString().split('T')[0];
const currentMonth = new Date().toISOString().slice(0, 7);

const defaultBudgetCategories: BudgetCategory[] = [
  { id: 'cat-1', name: 'Makanan & Minuman', monthlyLimit: 1200000, halfMonthLimit: 600000, color: '#f59e0b' },
  { id: 'cat-2', name: 'Transportasi', monthlyLimit: 400000, halfMonthLimit: 200000, color: '#3b82f6' },
  { id: 'cat-3', name: 'Tagihan & Utilitas', monthlyLimit: 500000, halfMonthLimit: 250000, color: '#8b5cf6' },
  { id: 'cat-4', name: 'Kesehatan', monthlyLimit: 300000, halfMonthLimit: 150000, color: '#10b981' },
  { id: 'cat-5', name: 'Lain-lain', monthlyLimit: 300000, halfMonthLimit: 150000, color: '#6b7280' },
];

const defaultTransactions: Transaction[] = [
  { id: 'trx-1', title: 'Bensin Motor', amount: 20000, date: today, category: 'cat-2', type: 'expense' },
  { id: 'trx-2', title: 'Makan Siang', amount: 25000, date: today, category: 'cat-1', type: 'expense' },
  { id: 'trx-3', title: 'Beli Tahu Supplier', amount: 300000, date: today, category: 'tofu-purchase', type: 'expense', subtype: 'other' },
  { id: 'trx-4', title: 'Gaji Bulan Mei', amount: 8000000, date: today, category: 'income', type: 'income', subtype: 'salary' },
];

const defaultTofuStock: TofuStock = {
  baru: { besar: 50, putih: 100, kuning: 120 },
  lama: { besar: 10, putih: 15, kuning: 5 },
  rusak: { besar: 2, putih: 0, kuning: 3 },
};

const defaultBuyers: TofuBuyer[] = [
  { id: 'b-1', name: 'Tri',   type: 'beli_putus',   hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-2', name: 'Endang', type: 'kongsinyasi', hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-3', name: 'Eko',    type: 'kongsinyasi', hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-4', name: 'Lina',   type: 'kongsinyasi', hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-5', name: 'Patut',  type: 'beli_putus',  hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-6', name: 'Danik',  type: 'kongsinyasi', hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-7', name: 'Sri',    type: 'kongsinyasi', hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-8', name: 'Ary',    type: 'beli_putus',  hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
  { id: 'b-9', name: 'B2C',    type: 'beli_putus',  hargaBesar: 12000, hargaPutih: 8000, hargaKuning: 8000 },
];

const defaultKosRentals: KosRental[] = [
  { id: 'kos-1', tenant: 'Fredi',       room: 'Kamar 1', monthlyRent: 350000, payments: [{ month: currentMonth, amountPaid: 350000, status: 'paid' }] },
  { id: 'kos-2', tenant: 'Toni',        room: 'Kamar 2', monthlyRent: 350000, payments: [{ month: currentMonth, amountPaid: 350000, status: 'paid' }] },
  { id: 'kos-3', tenant: 'Teman Ilyas', room: 'Kamar 3', monthlyRent: 350000, payments: [{ month: currentMonth, amountPaid: 0,       status: 'unpaid' }] },
  { id: 'kos-4', tenant: 'Kokom',       room: 'Kamar 4', monthlyRent: 400000, payments: [{ month: currentMonth, amountPaid: 200000, status: 'partial' }] },
];

const defaultPersonalDebts: PersonalDebt[] = [];

// ── Context ─────────────────────────────────────────────────────────────
interface AppContextType {
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  budgetCategories: BudgetCategory[];
  setBudgetCategories: React.Dispatch<React.SetStateAction<BudgetCategory[]>>;
  budgetPeriod: BudgetPeriod;
  setBudgetPeriod: React.Dispatch<React.SetStateAction<BudgetPeriod>>;
  tofuStock: TofuStock;
  setTofuStock: React.Dispatch<React.SetStateAction<TofuStock>>;
  tofuBuyers: TofuBuyer[];
  setTofuBuyers: React.Dispatch<React.SetStateAction<TofuBuyer[]>>;
  kosRentals: KosRental[];
  setKosRentals: React.Dispatch<React.SetStateAction<KosRental[]>>;
  personalDebts: PersonalDebt[];
  setPersonalDebts: React.Dispatch<React.SetStateAction<PersonalDebt[]>>;
  // Helpers
  getSpentByCategory: (categoryId: string) => number;
  getDailyBudgetInfo: () => { total: number; spent: number; remaining: number; daysLeft: number };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(defaultTransactions);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>(defaultBudgetCategories);
  const [budgetPeriod, setBudgetPeriod] = useState<BudgetPeriod>('1month');
  const [tofuStock, setTofuStock] = useState<TofuStock>(defaultTofuStock);
  const [tofuBuyers, setTofuBuyers] = useState<TofuBuyer[]>(defaultBuyers);
  const [kosRentals, setKosRentals] = useState<KosRental[]>(defaultKosRentals);
  const [personalDebts, setPersonalDebts] = useState<PersonalDebt[]>(defaultPersonalDebts);

  const addTransaction = useCallback((t: Omit<Transaction, 'id'>) => {
    const newTrx: Transaction = { ...t, id: `trx-${Date.now()}` };
    setTransactions(prev => [newTrx, ...prev]);
  }, []);

  const getSpentByCategory = useCallback((categoryId: string): number => {
    const now = new Date();
    const startDate = budgetPeriod === '1month'
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : now.getDate() <= 15
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : new Date(now.getFullYear(), now.getMonth(), 16);

    return transactions
      .filter(t => t.type === 'expense' && t.category === categoryId && new Date(t.date) >= startDate)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, budgetPeriod]);

  const getDailyBudgetInfo = useCallback(() => {
    const now = new Date();
    const totalMonthlyBudget = budgetCategories.reduce((sum, c) =>
      budgetPeriod === '1month' ? sum + c.monthlyLimit : sum + c.halfMonthLimit, 0);

    const daysInPeriod = budgetPeriod === '1month'
      ? new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
      : 15;

    const startDate = budgetPeriod === '1month'
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : now.getDate() <= 15
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : new Date(now.getFullYear(), now.getMonth(), 16);

    const daysPassed = Math.max(1, Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    const daysLeft = Math.max(0, daysInPeriod - daysPassed + 1);

    const dailyBudget = totalMonthlyBudget / daysInPeriod;
    const todayStr = now.toISOString().split('T')[0];
    const todaySpent = transactions
      .filter(t => t.type === 'expense' && t.date === todayStr && t.category !== 'tofu-purchase')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      total: dailyBudget,
      spent: todaySpent,
      remaining: dailyBudget - todaySpent,
      daysLeft,
    };
  }, [transactions, budgetCategories, budgetPeriod]);

  return (
    <AppContext.Provider value={{
      transactions, addTransaction,
      budgetCategories, setBudgetCategories,
      budgetPeriod, setBudgetPeriod,
      tofuStock, setTofuStock,
      tofuBuyers, setTofuBuyers,
      kosRentals, setKosRentals,
      personalDebts, setPersonalDebts,
      getSpentByCategory,
      getDailyBudgetInfo,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
