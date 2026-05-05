import { useState } from 'react';
import type { FC } from 'react';
import { Plus, Trash2, X, Edit3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { BudgetCategory } from '../context/AppContext';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

const CATEGORY_COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#ec4899', '#06b6d4', '#f97316'];

const BudgetPage: FC = () => {
  const { budgetCategories, setBudgetCategories, budgetPeriod, setBudgetPeriod, getSpentByCategory } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState<BudgetCategory | null>(null);
  const [name, setName] = useState('');
  const [monthly, setMonthly] = useState('');
  const [halfMonth, setHalfMonth] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);

  const totalBudget = budgetCategories.reduce((s, c) =>
    budgetPeriod === '1month' ? s + c.monthlyLimit : s + c.halfMonthLimit, 0);
  const totalSpent = budgetCategories.reduce((s, c) => s + getSpentByCategory(c.id), 0);

  const openAdd = () => {
    setEditingCat(null);
    setName(''); setMonthly(''); setHalfMonth(''); setColor(CATEGORY_COLORS[0]);
    setShowModal(true);
  };

  const openEdit = (cat: BudgetCategory) => {
    setEditingCat(cat);
    setName(cat.name);
    setMonthly(String(cat.monthlyLimit));
    setHalfMonth(String(cat.halfMonthLimit));
    setColor(cat.color);
    setShowModal(true);
  };

  const handleSave = () => {
    const ml = parseInt(monthly, 10);
    const hl = parseInt(halfMonth, 10);
    if (!name || !ml || !hl) return;

    if (editingCat) {
      setBudgetCategories(prev => prev.map(c => c.id === editingCat.id ? { ...c, name, monthlyLimit: ml, halfMonthLimit: hl, color } : c));
    } else {
      const newCat: BudgetCategory = { id: `cat-${Date.now()}`, name, monthlyLimit: ml, halfMonthLimit: hl, color };
      setBudgetCategories(prev => [...prev, newCat]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    setBudgetCategories(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div>
      <h1 className="text-h1" style={{ marginBottom: 'var(--spacing-sm)' }}>Budget</h1>

      {/* Period toggle */}
      <div className="flex gap-sm" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <button
          id="btn-period-1month"
          onClick={() => setBudgetPeriod('1month')}
          className={`btn ${budgetPeriod === '1month' ? 'btn-primary' : 'btn-surface'}`}
          style={{ flex: 1 }}
        >
          Per 1 Bulan
        </button>
        <button
          id="btn-period-halfmonth"
          onClick={() => setBudgetPeriod('halfmonth')}
          className={`btn ${budgetPeriod === 'halfmonth' ? 'btn-primary' : 'btn-surface'}`}
          style={{ flex: 1 }}
        >
          Per ½ Bulan
        </button>
      </div>

      {/* Total summary */}
      <div className="glass-panel" style={{ marginBottom: 'var(--spacing-lg)', borderLeft: '3px solid var(--primary-color)' }}>
        <div className="flex justify-between" style={{ marginBottom: '6px' }}>
          <span className="text-small">Total Budget ({budgetPeriod === '1month' ? 'Bulanan' : '½ Bulan'})</span>
          <span style={{ fontWeight: 700 }}>{rp(totalBudget)}</span>
        </div>
        <div className="flex justify-between" style={{ marginBottom: '8px' }}>
          <span className="text-small">Terpakai</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-expense)' }}>{rp(totalSpent)}</span>
        </div>
        <div className="flex justify-between" style={{ marginBottom: '8px' }}>
          <span className="text-small">Sisa</span>
          <span style={{ fontWeight: 700, color: totalBudget - totalSpent < 0 ? 'var(--accent-expense)' : 'var(--accent-income)' }}>
            {rp(Math.max(0, totalBudget - totalSpent))}
          </span>
        </div>
        <div style={{ background: 'var(--surface-color-light)', borderRadius: '6px', height: '8px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.min(100, (totalSpent / (totalBudget || 1)) * 100)}%`, background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))', borderRadius: '6px', transition: 'width 0.5s ease' }} />
        </div>
      </div>

      {/* Category list */}
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
        <h2 className="text-h3">Kategori Budget</h2>
        <button id="btn-add-category" onClick={openAdd} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem', gap: '4px' }}>
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="flex flex-col gap-sm">
        {budgetCategories.map(cat => {
          const spent = getSpentByCategory(cat.id);
          const limit = budgetPeriod === '1month' ? cat.monthlyLimit : cat.halfMonthLimit;
          const pct = Math.min(100, (spent / (limit || 1)) * 100);
          const sisa = Math.max(0, limit - spent);
          return (
            <div key={cat.id} className="glass-panel" style={{ borderLeft: `3px solid ${cat.color}` }}>
              <div className="flex justify-between items-center" style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>{cat.name}</span>
                <div className="flex items-center gap-sm">
                  <button onClick={() => openEdit(cat)} className="btn btn-surface" style={{ width: '30px', height: '30px', borderRadius: '50%', padding: 0 }}><Edit3 size={14} /></button>
                  <button onClick={() => handleDelete(cat.id)} className="btn btn-surface" style={{ width: '30px', height: '30px', borderRadius: '50%', padding: 0, color: 'var(--accent-expense)' }}><Trash2 size={14} /></button>
                </div>
              </div>

              <div className="flex justify-between" style={{ marginBottom: '4px' }}>
                <span className="text-small">Limit: {rp(limit)}</span>
                <span className="text-small" style={{ color: pct >= 100 ? 'var(--accent-expense)' : pct >= 80 ? 'var(--accent-tofu)' : 'var(--accent-income)' }}>
                  Sisa: {rp(sisa)}
                </span>
              </div>
              <div style={{ background: 'var(--surface-color-light)', borderRadius: '4px', height: '6px', overflow: 'hidden', marginBottom: '4px' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct >= 100 ? 'var(--accent-expense)' : pct >= 80 ? 'var(--accent-tofu)' : cat.color, borderRadius: '4px', transition: 'width 0.4s ease' }} />
              </div>
              <div className="flex justify-between">
                <span className="text-small" style={{ color: 'var(--text-secondary)' }}>Terpakai: {rp(spent)}</span>
                <span className="text-small" style={{ color: 'var(--text-secondary)' }}>{Math.round(pct)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Add / Edit Modal ─────────────────────────── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setShowModal(false)}>
          <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
              <h3 className="text-h3">{editingCat ? 'Edit' : 'Tambah'} Kategori</h3>
              <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>

            <input type="text" placeholder="Nama Kategori" value={name} onChange={e => setName(e.target.value)} style={inputStyle} autoFocus />
            <input type="number" placeholder="Limit 1 Bulan (Rp)" value={monthly} onChange={e => { setMonthly(e.target.value); setHalfMonth(String(Math.round(parseInt(e.target.value || '0', 10) / 2))); }} style={inputStyle} />
            <input type="number" placeholder="Limit ½ Bulan (Rp)" value={halfMonth} onChange={e => setHalfMonth(e.target.value)} style={inputStyle} />

            {/* Color picker */}
            <p className="text-small" style={{ marginBottom: '8px' }}>Warna:</p>
            <div className="flex gap-sm" style={{ marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
              {CATEGORY_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: c, border: color === c ? '3px solid white' : '2px solid transparent', cursor: 'pointer', outline: 'none' }}
                />
              ))}
            </div>

            <button className="btn btn-primary" style={{ width: '100%', height: '52px' }} onClick={handleSave}>
              {editingCat ? 'Perbarui' : 'Simpan'}
            </button>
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

export default BudgetPage;
