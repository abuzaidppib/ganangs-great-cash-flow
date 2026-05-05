import type { FC } from 'react';
import { Sparkles, BarChart2, TrendingUp, TrendingDown } from 'lucide-react';
import { useApp } from '../context/AppContext';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

const ReportsPage: FC = () => {
  const { transactions, budgetCategories, getSpentByCategory, budgetPeriod } = useApp();

  const totalExpense = transactions.filter(t => t.type === 'expense' && t.category !== 'tofu-purchase').reduce((s, t) => s + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const tofuCost = transactions.filter(t => t.category === 'tofu-purchase').reduce((s, t) => s + t.amount, 0);
  const netCashFlow = totalIncome - totalExpense;

  return (
    <div>
      <h1 className="text-h1" style={{ marginBottom: 'var(--spacing-lg)' }}>Reports</h1>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-lg)' }}>
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-income)' }}>
          <div className="flex items-center gap-sm" style={{ marginBottom: '4px' }}><TrendingUp size={16} color="var(--accent-income)" /><span className="text-small">Income</span></div>
          <p style={{ fontWeight: 700, color: 'var(--accent-income)', fontSize: '1.1rem' }}>{rp(totalIncome)}</p>
        </div>
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-expense)' }}>
          <div className="flex items-center gap-sm" style={{ marginBottom: '4px' }}><TrendingDown size={16} color="var(--accent-expense)" /><span className="text-small">Expense</span></div>
          <p style={{ fontWeight: 700, color: 'var(--accent-expense)', fontSize: '1.1rem' }}>{rp(totalExpense)}</p>
        </div>
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-tofu)' }}>
          <p className="text-small" style={{ marginBottom: '4px' }}>Modal Tahu</p>
          <p style={{ fontWeight: 700, color: 'var(--accent-tofu)', fontSize: '1.1rem' }}>{rp(tofuCost)}</p>
        </div>
        <div className="glass-panel" style={{ borderLeft: `3px solid ${netCashFlow >= 0 ? 'var(--accent-income)' : 'var(--accent-expense)'}` }}>
          <p className="text-small" style={{ marginBottom: '4px' }}>Net Cash Flow</p>
          <p style={{ fontWeight: 700, color: netCashFlow >= 0 ? 'var(--accent-income)' : 'var(--accent-expense)', fontSize: '1.1rem' }}>{rp(Math.abs(netCashFlow))}</p>
        </div>
      </div>

      {/* AI Insights Card */}
      <div className="glass-panel" style={{ marginBottom: 'var(--spacing-lg)', background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(0,242,254,0.05))', border: '1px solid rgba(139,92,246,0.3)' }}>
        <div className="flex items-center gap-sm" style={{ marginBottom: 'var(--spacing-sm)', color: '#a78bfa' }}>
          <Sparkles size={18} />
          <h2 className="text-h3">Gemini AI Insights</h2>
        </div>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          Hubungkan ke backend Google Apps Script dan masukkan Gemini API Key Anda di <code>gas-backend/Code.gs</code> untuk mengaktifkan analisis keuangan cerdas secara otomatis.
        </p>
      </div>

      {/* Budget category breakdown */}
      <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-md)' }}>Rincian Budget per Kategori</h3>
      <div className="flex flex-col gap-sm" style={{ marginBottom: 'var(--spacing-lg)' }}>
        {budgetCategories.map(cat => {
          const spent = getSpentByCategory(cat.id);
          const limit = budgetPeriod === '1month' ? cat.monthlyLimit : cat.halfMonthLimit;
          const pct = Math.min(100, (spent / (limit || 1)) * 100);
          return (
            <div key={cat.id} className="glass-panel">
              <div className="flex justify-between items-center" style={{ marginBottom: '4px' }}>
                <div className="flex items-center gap-sm">
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.color }} />
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.name}</span>
                </div>
                <span style={{ fontSize: '0.8rem', color: pct >= 100 ? 'var(--accent-expense)' : 'var(--text-secondary)' }}>
                  {rp(spent)} / {rp(limit)}
                </span>
              </div>
              <div style={{ background: 'var(--surface-color-light)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct >= 100 ? 'var(--accent-expense)' : pct >= 80 ? 'var(--accent-tofu)' : cat.color, borderRadius: '4px', transition: 'width 0.4s ease' }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Transaction history */}
      <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-md)' }}>
        <BarChart2 size={18} style={{ display: 'inline', marginRight: '8px' }} />
        Semua Transaksi ({transactions.length})
      </h3>
      <div className="flex flex-col gap-sm">
        {transactions.map(t => (
          <div key={t.id} className="glass-panel flex justify-between items-center" style={{ padding: '10px var(--spacing-md)' }}>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</p>
              <p className="text-small">{t.date} • {t.type === 'income' ? 'Income' : 'Expense'}</p>
            </div>
            <p style={{ fontWeight: 700, color: t.type === 'income' ? 'var(--accent-income)' : 'var(--accent-expense)' }}>
              {t.type === 'income' ? '+' : '-'}{rp(t.amount)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;
