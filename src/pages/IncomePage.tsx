import { useState } from 'react';
import type { FC } from 'react';
import { Plus, X, Briefcase, Home, Box, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

type IncomeModal = null | 'salary' | 'kos';

const IncomePage: FC = () => {
  const { transactions, addTransaction, kosRentals, setKosRentals } = useApp();

  const [modal, setModal] = useState<IncomeModal>(null);
  const [salaryAmount, setSalaryAmount] = useState('');
  const [salaryNote, setSalaryNote] = useState('');

  const [selectedKosId, setSelectedKosId] = useState('');
  const [kosAmount, setKosAmount] = useState('');

  const incomes = transactions.filter(t => t.type === 'income');
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
  const salaryTotal = incomes.filter(t => t.subtype === 'salary').reduce((s, t) => s + t.amount, 0);
  const kosTotal = incomes.filter(t => t.subtype === 'kos').reduce((s, t) => s + t.amount, 0);
  const tofuTotal = incomes.filter(t => t.subtype === 'tofu').reduce((s, t) => s + t.amount, 0);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const handleSaveSalary = () => {
    const amt = parseInt(salaryAmount, 10);
    if (!amt) return;
    addTransaction({ title: salaryNote || 'Gaji Bulanan', amount: amt, date: new Date().toISOString().split('T')[0], category: 'income', type: 'income', subtype: 'salary' });
    setSalaryAmount(''); setSalaryNote('');
    setModal(null);
  };

  const handleSaveKos = () => {
    const amt = parseInt(kosAmount, 10);
    if (!amt || !selectedKosId) return;
    const rental = kosRentals.find(k => k.id === selectedKosId);
    if (!rental) return;

    addTransaction({ title: `Kos — ${rental.tenant}`, amount: amt, date: new Date().toISOString().split('T')[0], category: 'income', type: 'income', subtype: 'kos' });

    // Update payment status
    setKosRentals(prev => prev.map(k => {
      if (k.id !== selectedKosId) return k;
      const existing = k.payments.find(p => p.month === currentMonth);
      const newPaid = (existing?.amountPaid ?? 0) + amt;
      const newStatus: 'paid' | 'partial' | 'unpaid' = newPaid >= k.monthlyRent ? 'paid' : newPaid > 0 ? 'partial' : 'unpaid';
      const updatedPayments = existing
        ? k.payments.map(p => p.month === currentMonth ? { ...p, amountPaid: newPaid, status: newStatus } : p)
        : [...k.payments, { month: currentMonth, amountPaid: newPaid, status: newStatus }];
      return { ...k, payments: updatedPayments };
    }));

    setKosAmount(''); setSelectedKosId('');
    setModal(null);
  };

  return (
    <div>
      <h1 className="text-h1" style={{ marginBottom: 'var(--spacing-sm)' }}>Income</h1>

      {/* Total */}
      <div className="glass-panel" style={{ marginBottom: 'var(--spacing-lg)', background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(0,242,254,0.05))', borderLeft: '3px solid var(--accent-income)' }}>
        <p className="text-small" style={{ marginBottom: '2px' }}>Total Pemasukan (Bulan Ini)</p>
        <p style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--accent-income)' }}>{rp(totalIncome)}</p>
      </div>

      {/* Source cards */}
      <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-md)' }}>Sumber Pemasukan</h3>
      <div className="flex flex-col gap-sm" style={{ marginBottom: 'var(--spacing-lg)' }}>

        {/* Salary */}
        <div className="glass-panel">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-md">
              <div style={{ padding: '10px', background: 'rgba(0,242,254,0.1)', borderRadius: '50%' }}><Briefcase size={20} color="var(--primary-color)" /></div>
              <div>
                <p style={{ fontWeight: 600 }}>Gaji</p>
                <p className="text-small">Bulan ini</p>
              </div>
            </div>
            <div className="flex items-center gap-sm">
              <p style={{ fontWeight: 700 }}>{rp(salaryTotal)}</p>
              <button id="btn-add-salary" onClick={() => setModal('salary')} className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }}><Plus size={18} /></button>
            </div>
          </div>
        </div>

        {/* Tofu Net Profit (auto) */}
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-tofu)' }}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-md">
              <div style={{ padding: '10px', background: 'rgba(245,158,11,0.1)', borderRadius: '50%' }}><Box size={20} color="var(--accent-tofu)" /></div>
              <div>
                <p style={{ fontWeight: 600 }}>Profit Bersih Tahu</p>
                <p className="text-small">Otomatis dari penjualan</p>
              </div>
            </div>
            <p style={{ fontWeight: 700, color: 'var(--accent-tofu)' }}>{rp(tofuTotal)}</p>
          </div>
        </div>

        {/* Kos Rentals */}
        <div className="glass-panel">
          <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-sm)' }}>
            <div className="flex items-center gap-md">
              <div style={{ padding: '10px', background: 'rgba(139,92,246,0.1)', borderRadius: '50%' }}><Home size={20} color="var(--accent-kos)" /></div>
              <div>
                <p style={{ fontWeight: 600 }}>Kos Rentals</p>
                <p className="text-small">Bulan ini</p>
              </div>
            </div>
            <div className="flex items-center gap-sm">
              <p style={{ fontWeight: 700 }}>{rp(kosTotal)}</p>
              <button id="btn-add-kos" onClick={() => setModal('kos')} className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }}><Plus size={18} /></button>
            </div>
          </div>
          {/* Per-tenant status */}
          {kosRentals.map(k => {
            const pm = k.payments.find(p => p.month === currentMonth);
            const status = pm?.status ?? 'unpaid';
            const paid = pm?.amountPaid ?? 0;
            return (
              <div key={k.id} className="flex justify-between items-center" style={{ padding: '6px 0', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.85rem' }}>{k.tenant} ({k.room})</span>
                <div className="flex items-center gap-sm">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{rp(paid)} / {rp(k.monthlyRent)}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px', fontWeight: 600, background: status === 'paid' ? 'rgba(16,185,129,0.2)' : status === 'partial' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)', color: status === 'paid' ? 'var(--accent-income)' : status === 'partial' ? 'var(--accent-tofu)' : 'var(--accent-expense)' }}>
                    {status === 'paid' ? 'Lunas' : status === 'partial' ? 'Sebagian' : 'Belum'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent income transactions */}
      <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-md)' }}>Riwayat</h3>
      <div className="flex flex-col gap-sm">
        {incomes.length === 0 && <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Belum ada pemasukan</div>}
        {incomes.map(t => (
          <div key={t.id} className="glass-panel flex justify-between items-center" style={{ padding: '12px var(--spacing-md)' }}>
            <div className="flex items-center gap-sm">
              <TrendingUp size={16} color="var(--accent-income)" />
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</p>
                <p className="text-small">{t.date}</p>
              </div>
            </div>
            <p style={{ fontWeight: 700, color: 'var(--accent-income)' }}>+{rp(t.amount)}</p>
          </div>
        ))}
      </div>

      {/* ── Salary Modal ───────────────────────── */}
      {modal === 'salary' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setModal(null)}>
          <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
              <h3 className="text-h3">Input Gaji</h3>
              <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setModal(null)}><X size={18} /></button>
            </div>
            <input type="text" placeholder="Keterangan (opsional)" value={salaryNote} onChange={e => setSalaryNote(e.target.value)} style={inputStyle} />
            <input type="number" placeholder="Jumlah (Rp)" value={salaryAmount} onChange={e => setSalaryAmount(e.target.value)} style={inputStyle} autoFocus />
            <button className="btn btn-primary" style={{ width: '100%', height: '52px' }} onClick={handleSaveSalary}>Simpan</button>
          </div>
        </div>
      )}

      {/* ── Kos Modal ───────────────────────────── */}
      {modal === 'kos' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setModal(null)}>
          <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
              <h3 className="text-h3">Bayar Kos</h3>
              <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setModal(null)}><X size={18} /></button>
            </div>
            <div style={{ position: 'relative', marginBottom: 'var(--spacing-sm)' }}>
              <select value={selectedKosId} onChange={e => { setSelectedKosId(e.target.value); const k = kosRentals.find(r => r.id === e.target.value); if (k) { const pm = k.payments.find(p => p.month === currentMonth); setKosAmount(String(k.monthlyRent - (pm?.amountPaid ?? 0))); } }} style={{ ...inputStyle, appearance: 'none' as const }}>
                <option value="" disabled>Pilih Penyewa...</option>
                {kosRentals.map(k => {
                  const pm = k.payments.find(p => p.month === currentMonth);
                  const sisa = k.monthlyRent - (pm?.amountPaid ?? 0);
                  return <option key={k.id} value={k.id}>{k.tenant} — sisa {rp(Math.max(0, sisa))}</option>;
                })}
              </select>
            </div>
            <input type="number" placeholder="Jumlah dibayar (Rp)" value={kosAmount} onChange={e => setKosAmount(e.target.value)} style={inputStyle} />
            <button className="btn btn-primary" style={{ width: '100%', height: '52px' }} onClick={handleSaveKos} disabled={!selectedKosId || !kosAmount}>Simpan</button>
          </div>
        </div>
      )}
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)',
  color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '12px 16px',
  fontSize: '1rem', fontFamily: 'var(--font-body)', outline: 'none', marginBottom: '12px',
};

export default IncomePage;
