import { useState } from 'react';
import type { FC } from 'react';
import { AlertCircle, CheckCircle, Clock, Plus, X, Home } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PersonalDebt } from '../context/AppContext';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
const currentMonth = new Date().toISOString().slice(0, 7);

const DebtsPage: FC = () => {
  const { kosRentals, personalDebts, setPersonalDebts } = useApp();

  const [showDebtModal, setShowDebtModal] = useState(false);
  const [debtName, setDebtName] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDir, setDebtDir] = useState<'owe' | 'owed'>('owed');
  const [debtDesc, setDebtDesc] = useState('');

  const handleAddDebt = () => {
    const amt = parseInt(debtAmount, 10);
    if (!debtName || !amt) return;
    const newDebt: PersonalDebt = {
      id: `debt-${Date.now()}`,
      name: debtName,
      direction: debtDir,
      amount: amt,
      description: debtDesc,
      date: new Date().toISOString().split('T')[0],
      settled: false,
    };
    setPersonalDebts(prev => [newDebt, ...prev]);
    setDebtName(''); setDebtAmount(''); setDebtDesc('');
    setShowDebtModal(false);
  };

  const totalKosArrears = kosRentals.reduce((sum, k) => {
    const pm = k.payments.find(p => p.month === currentMonth);
    return sum + Math.max(0, k.monthlyRent - (pm?.amountPaid ?? 0));
  }, 0);

  const totalOwed = personalDebts.filter(d => !d.settled && d.direction === 'owed').reduce((s, d) => s + d.amount, 0);
  const totalOwe = personalDebts.filter(d => !d.settled && d.direction === 'owe').reduce((s, d) => s + d.amount, 0);

  return (
    <div>
      <h1 className="text-h1" style={{ marginBottom: 'var(--spacing-lg)' }}>Hutang Piutang</h1>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-lg)' }}>
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-income)' }}>
          <p className="text-small">Piutang (Orang berhutang)</p>
          <p style={{ fontWeight: 700, color: 'var(--accent-income)', fontSize: '1.1rem' }}>{rp(totalOwed)}</p>
        </div>
        <div className="glass-panel" style={{ borderLeft: '3px solid var(--accent-expense)' }}>
          <p className="text-small">Hutang (Saya berhutang)</p>
          <p style={{ fontWeight: 700, color: 'var(--accent-expense)', fontSize: '1.1rem' }}>{rp(totalOwe)}</p>
        </div>
      </div>

      {/* ── Kos Arrears ──────────────────────── */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-sm)' }}>
          <h2 className="text-h3" style={{ color: 'var(--accent-kos)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Home size={18} /> Tunggakan Kos
          </h2>
          <span style={{ fontWeight: 700, color: 'var(--accent-expense)', fontSize: '0.9rem' }}>{rp(totalKosArrears)}</span>
        </div>

        <div className="flex flex-col gap-sm">
          {kosRentals.map(k => {
            const pm = k.payments.find(p => p.month === currentMonth);
            const status = pm?.status ?? 'unpaid';
            const paid = pm?.amountPaid ?? 0;
            const sisa = k.monthlyRent - paid;
            return (
              <div key={k.id} className="glass-panel" style={{ borderLeft: `3px solid ${status === 'paid' ? 'var(--accent-income)' : status === 'partial' ? 'var(--accent-tofu)' : 'var(--accent-expense)'}` }}>
                <div className="flex justify-between items-center" style={{ marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600 }}>{k.tenant} <span className="text-small">({k.room})</span></span>
                  <span className="flex items-center gap-sm" style={{ color: status === 'paid' ? 'var(--accent-income)' : status === 'partial' ? 'var(--accent-tofu)' : 'var(--accent-expense)' }}>
                    {status === 'paid' ? <CheckCircle size={16} /> : status === 'partial' ? <Clock size={16} /> : <AlertCircle size={16} />}
                    {status === 'paid' ? 'Lunas' : status === 'partial' ? 'Sebagian' : 'Belum Bayar'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <p className="text-small">{rp(paid)} / {rp(k.monthlyRent)}</p>
                  {sisa > 0 && <p className="text-small" style={{ color: 'var(--accent-expense)', fontWeight: 600 }}>Kurang: {rp(sisa)}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Personal Debts ───────────────────── */}
      <div>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-sm)' }}>
          <h2 className="text-h3">Hutang Piutang Personal</h2>
          <button id="btn-add-debt" onClick={() => setShowDebtModal(true)} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem', gap: '4px' }}>
            <Plus size={16} /> Tambah
          </button>
        </div>

        <div className="flex flex-col gap-sm">
          {personalDebts.length === 0 && (
            <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 'var(--spacing-xl)' }}>
              Belum ada hutang piutang personal
            </div>
          )}
          {personalDebts.map(d => (
            <div key={d.id} className="glass-panel" style={{ borderLeft: `3px solid ${d.direction === 'owed' ? 'var(--accent-income)' : 'var(--accent-expense)'}` }}>
              <div className="flex justify-between items-center" style={{ marginBottom: '4px' }}>
                <span style={{ fontWeight: 600 }}>{d.name}</span>
                <span style={{ fontWeight: 700, color: d.direction === 'owed' ? 'var(--accent-income)' : 'var(--accent-expense)' }}>
                  {d.direction === 'owed' ? '+' : '-'}{rp(d.amount)}
                </span>
              </div>
              <p className="text-small">{d.direction === 'owed' ? 'Piutang' : 'Hutang'} • {d.date}</p>
              {d.description && <p className="text-small">{d.description}</p>}
              <button
                onClick={() => setPersonalDebts(prev => prev.map(p => p.id === d.id ? { ...p, settled: true } : p))}
                className="btn btn-surface"
                style={{ marginTop: '8px', padding: '4px 12px', fontSize: '0.8rem' }}
                disabled={d.settled}
              >
                {d.settled ? '✓ Lunas' : 'Tandai Lunas'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Add Debt Modal ───────────────────── */}
      {showDebtModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setShowDebtModal(false)}>
          <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
              <h3 className="text-h3">Tambah Hutang Piutang</h3>
              <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setShowDebtModal(false)}><X size={18} /></button>
            </div>

            {/* Direction toggle */}
            <div className="flex gap-sm" style={{ marginBottom: 'var(--spacing-sm)' }}>
              <button onClick={() => setDebtDir('owed')} className={`btn ${debtDir === 'owed' ? 'btn-primary' : 'btn-surface'}`} style={{ flex: 1 }}>Piutang (saya diutang)</button>
              <button onClick={() => setDebtDir('owe')} className={`btn ${debtDir === 'owe' ? 'btn-primary' : 'btn-surface'}`} style={{ flex: 1 }}>Hutang (saya berhutang)</button>
            </div>

            <input type="text" placeholder="Nama" value={debtName} onChange={e => setDebtName(e.target.value)} style={inputStyle} autoFocus />
            <input type="number" placeholder="Jumlah (Rp)" value={debtAmount} onChange={e => setDebtAmount(e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Keterangan (opsional)" value={debtDesc} onChange={e => setDebtDesc(e.target.value)} style={inputStyle} />
            <button className="btn btn-primary" style={{ width: '100%', height: '52px' }} onClick={handleAddDebt}>Simpan</button>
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

export default DebtsPage;
