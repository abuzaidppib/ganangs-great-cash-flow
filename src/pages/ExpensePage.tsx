import { useState, useRef } from 'react';
import type { FC } from 'react';
import { Plus, Mic, Camera, X, Box, Settings, CheckCircle2, ChevronDown, Keyboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

type InputMode = null | 'keyboard' | 'tofu';

interface FeedbackData {
  categoryName: string;
  categoryColor: string;
  spent: number;
  limit: number;
  expenseTitle: string;
  expenseAmount: number;
}

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

const ExpensePage: FC = () => {
  const navigate = useNavigate();
  const {
    transactions, addTransaction,
    budgetCategories, budgetPeriod,
    setTofuStock,
    getSpentByCategory, getDailyBudgetInfo,
  } = useApp();

  // Overlay state
  const [inputMode, setInputMode] = useState<InputMode>(null);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);

  // Keyboard expense form
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState('');

  // Tofu purchasing form
  const [tofuBesar, setTofuBesar] = useState('');
  const [tofuPutih, setTofuPutih] = useState('');
  const [tofuKuning, setTofuKuning] = useState('');

  // Mic state
  const [isListening, setIsListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const daily = getDailyBudgetInfo();
  const budgetPct = Math.min(100, (daily.spent / (daily.total || 1)) * 100);

  const expenses = transactions.filter(t => t.type === 'expense');

  const closeOverlay = () => {
    setInputMode(null);
    setFeedback(null);
    resetForms();
  };

  const resetForms = () => {
    setTitle(''); setAmount(''); setSelectedCat('');
    setTofuBesar(''); setTofuPutih(''); setTofuKuning('');
  };

  const handleSubmitExpense = () => {
    if (!title || !amount || !selectedCat) return;
    const amt = parseInt(amount.replace(/\D/g, ''), 10);
    if (isNaN(amt) || amt <= 0) return;

    addTransaction({ title, amount: amt, date: new Date().toISOString().split('T')[0], category: selectedCat, type: 'expense' });

    const cat = budgetCategories.find(c => c.id === selectedCat);
    if (cat) {
      const newSpent = getSpentByCategory(selectedCat) + amt;
      const limit = budgetPeriod === '1month' ? cat.monthlyLimit : cat.halfMonthLimit;
      setFeedback({ categoryName: cat.name, categoryColor: cat.color, spent: newSpent, limit, expenseTitle: title, expenseAmount: amt });
      setInputMode(null);
      resetForms();
    }
  };

  const handleSubmitTofu = () => {
    const besar = parseInt(tofuBesar || '0', 10);
    const putih = parseInt(tofuPutih || '0', 10);
    const kuning = parseInt(tofuKuning || '0', 10);
    if (besar === 0 && putih === 0 && kuning === 0) return;

    const totalCost = besar * 9000 + putih * 6000 + kuning * 6000;

    addTransaction({
      title: `Beli Tahu: ${besar}B ${putih}P ${kuning}K`,
      amount: totalCost,
      date: new Date().toISOString().split('T')[0],
      category: 'tofu-purchase',
      type: 'expense',
    });

    // ✅ Update tofu stock immediately
    setTofuStock(prev => ({
      ...prev,
      baru: {
        besar: prev.baru.besar + besar,
        putih: prev.baru.putih + putih,
        kuning: prev.baru.kuning + kuning,
      }
    }));

    setFeedback({
      categoryName: 'Pembelian Tahu',
      categoryColor: '#f59e0b',
      spent: totalCost,
      limit: 0,
      expenseTitle: `${besar} Besar, ${putih} Putih, ${kuning} Kuning`,
      expenseAmount: totalCost,
    });
    setInputMode(null);
    resetForms();
  };

  const handleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition not supported on this browser.'); return; }
    const rec = new SR();
    rec.lang = 'id-ID';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0][0].transcript;
      // Simple parser: "beli bensin 20000"
      setTitle(transcript);
      const numMatch = transcript.match(/(\d[\d.,]*)/);
      if (numMatch) setAmount(numMatch[1].replace('.', '').replace(',', ''));
      setInputMode('keyboard');
      setIsListening(false);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const catName = (catId: string) => {
    if (catId === 'tofu-purchase') return 'Beli Tahu';
    return budgetCategories.find(c => c.id === catId)?.name ?? catId;
  };

  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      {/* ── Header ─────────────────────────────────────────── */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-sm)' }}>
          <h1 className="text-h1 text-gradient">Ganang's treasury</h1>
          <button
            id="settings-btn"
            onClick={() => navigate('/settings')}
            className="btn btn-surface"
            style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }}
          >
            <Settings size={18} />
          </button>
        </div>

        {/* Daily budget card */}
        <div className="glass-panel" style={{ background: 'linear-gradient(135deg, rgba(0,242,254,0.08), rgba(79,172,254,0.08))', borderLeft: '3px solid var(--primary-color)' }}>
          <div className="flex justify-between items-center" style={{ marginBottom: '6px' }}>
            <span className="text-small">Budget Harian</span>
            <span className="text-small">{budgetPeriod === '1month' ? '1 Bulan' : '½ Bulan'}</span>
          </div>
          <div className="flex justify-between items-center" style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-heading)', color: daily.remaining < 0 ? 'var(--accent-expense)' : 'var(--text-primary)' }}>
              {rp(Math.max(0, daily.remaining))}
            </span>
            <span className="text-small">
              Terpakai: <span style={{ color: 'var(--accent-expense)', fontWeight: 600 }}>{rp(daily.spent)}</span>
            </span>
          </div>
          {/* Progress bar */}
          <div style={{ background: 'var(--surface-color-light)', borderRadius: '6px', height: '6px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${budgetPct}%`,
              background: budgetPct >= 90 ? 'var(--accent-expense)' : budgetPct >= 70 ? 'var(--accent-tofu)' : 'var(--primary-color)',
              borderRadius: '6px',
              transition: 'width 0.5s ease',
            }} />
          </div>
          <p className="text-small" style={{ marginTop: '4px', textAlign: 'right' }}>
            {daily.daysLeft} hari lagi
          </p>
        </div>
      </div>

      {/* ── Expense List ────────────────────────────────────── */}
      <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-md)' }}>Pengeluaran Terbaru</h3>
      <div className="flex flex-col gap-sm" style={{ marginBottom: '80px' }}>
        {expenses.length === 0 && (
          <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 'var(--spacing-xl)' }}>
            Belum ada pengeluaran hari ini
          </div>
        )}
        {expenses.map(trx => {
          const cat = budgetCategories.find(c => c.id === trx.category);
          return (
            <div key={trx.id} className="glass-panel flex justify-between items-center" style={{ padding: '12px var(--spacing-md)' }}>
              <div className="flex items-center gap-md">
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat?.color ?? 'var(--accent-tofu)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{trx.title}</p>
                  <p className="text-small">{catName(trx.category)} • {trx.date}</p>
                </div>
              </div>
              <p style={{ fontWeight: 700, color: 'var(--accent-expense)', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                -{rp(trx.amount)}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── FAB ─────────────────────────────────────────────── */}
      {inputMode === null && !feedback && (
        <button
          id="fab-plus"
          className="btn btn-primary"
          style={{ position: 'fixed', bottom: '90px', right: 'var(--spacing-lg)', width: '58px', height: '58px', borderRadius: '50%', padding: 0, zIndex: 50, boxShadow: '0 0 24px var(--primary-glow)' }}
          onClick={() => setInputMode('keyboard')}
        >
          <Plus size={28} />
        </button>
      )}

      {/* ── Input Overlay (backdrop) ─────────────────────────── */}
      {(inputMode !== null) && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
          onClick={closeOverlay}
        >
          <div
            className="animate-slide-up"
            style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', paddingBottom: 'calc(var(--spacing-lg) + env(safe-area-inset-bottom))' }}
            onClick={e => e.stopPropagation()}
          >

            {/* ── Mode: Keyboard Expense ── */}
            {inputMode === 'keyboard' && (
              <div>
                <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
                  <h3 className="text-h3">Catat Pengeluaran</h3>
                  <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={closeOverlay}><X size={18} /></button>
                </div>

                {/* Title input */}
                <input
                  id="expense-title"
                  type="text"
                  placeholder="Nama pengeluaran..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  style={{ width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '12px var(--spacing-md)', fontSize: '1rem', marginBottom: 'var(--spacing-sm)', fontFamily: 'var(--font-body)', outline: 'none' }}
                  autoFocus
                />

                {/* Amount input */}
                <input
                  id="expense-amount"
                  type="number"
                  placeholder="Jumlah (Rp)"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  style={{ width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '12px var(--spacing-md)', fontSize: '1rem', marginBottom: 'var(--spacing-sm)', fontFamily: 'var(--font-body)', outline: 'none' }}
                />

                {/* Category selector */}
                <div style={{ position: 'relative', marginBottom: 'var(--spacing-md)' }}>
                  <select
                    id="expense-category"
                    value={selectedCat}
                    onChange={e => setSelectedCat(e.target.value)}
                    style={{ width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: selectedCat ? 'var(--text-primary)' : 'var(--text-secondary)', borderRadius: 'var(--radius-md)', padding: '12px var(--spacing-md)', fontSize: '1rem', fontFamily: 'var(--font-body)', outline: 'none', appearance: 'none' }}
                  >
                    <option value="" disabled>Pilih Kategori...</option>
                    {budgetCategories.map(c => {
                      const spent = getSpentByCategory(c.id);
                      const limit = budgetPeriod === '1month' ? c.monthlyLimit : c.halfMonthLimit;
                      return (
                        <option key={c.id} value={c.id}>
                          {c.name} — sisa {rp(Math.max(0, limit - spent))}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-secondary)' }} />
                </div>

                {/* Submit + action buttons */}
                <div className="flex gap-sm">
                  <button
                    id="btn-mic-overlay"
                    className="btn btn-surface"
                    style={{ width: '52px', height: '52px', borderRadius: '50%', padding: 0, flexShrink: 0, border: isListening ? '2px solid var(--primary-color)' : undefined, color: isListening ? 'var(--primary-color)' : undefined }}
                    onClick={handleMic}
                  >
                    <Mic size={22} />
                  </button>
                  <button
                    id="btn-submit-expense"
                    className="btn btn-primary"
                    style={{ flex: 1, height: '52px' }}
                    onClick={handleSubmitExpense}
                    disabled={!title || !amount || !selectedCat}
                  >
                    Simpan
                  </button>
                </div>
              </div>
            )}

            {/* ── Mode: Tofu Purchasing ── */}
            {inputMode === 'tofu' && (
              <div>
                <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
                  <h3 className="text-h3" style={{ color: 'var(--accent-tofu)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Box size={20} /> Beli Tahu
                  </h3>
                  <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={closeOverlay}><X size={18} /></button>
                </div>

                <p className="text-small" style={{ marginBottom: 'var(--spacing-md)' }}>Harga beli: Besar Rp9.000 • Putih Rp6.000 • Kuning Rp6.000</p>

                {(['besar', 'putih', 'kuning'] as const).map((jenis, i) => {
                  const vals = [tofuBesar, tofuPutih, tofuKuning];
                  const setters = [setTofuBesar, setTofuPutih, setTofuKuning];
                  const colors = ['var(--accent-income)', 'var(--text-primary)', 'var(--accent-tofu)'];
                  return (
                    <div key={jenis} className="flex items-center gap-md" style={{ marginBottom: 'var(--spacing-sm)' }}>
                      <span style={{ width: '60px', color: colors[i], fontWeight: 600, fontFamily: 'var(--font-heading)', textTransform: 'capitalize' }}>{jenis}</span>
                      <input
                        id={`tofu-${jenis}`}
                        type="number"
                        placeholder="0"
                        value={vals[i]}
                        onChange={e => setters[i](e.target.value)}
                        style={{ flex: 1, background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '10px var(--spacing-md)', fontSize: '1rem', fontFamily: 'var(--font-body)', outline: 'none' }}
                      />
                      <span className="text-small" style={{ width: '70px', textAlign: 'right' }}>
                        {rp((parseInt(vals[i] || '0', 10)) * (jenis === 'besar' ? 9000 : 6000))}
                      </span>
                    </div>
                  );
                })}

                <div style={{ background: 'var(--surface-color-light)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-sm) var(--spacing-md)', marginTop: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
                  <div className="flex justify-between">
                    <span className="text-small">Total Biaya:</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-tofu)' }}>
                      {rp((parseInt(tofuBesar || '0', 10) * 9000) + (parseInt(tofuPutih || '0', 10) * 6000) + (parseInt(tofuKuning || '0', 10) * 6000))}
                    </span>
                  </div>
                </div>

                <button
                  id="btn-submit-tofu"
                  className="btn btn-primary"
                  style={{ width: '100%', height: '52px' }}
                  onClick={handleSubmitTofu}
                >
                  Simpan & Update Stok
                </button>
              </div>
            )}

            {/* ── Quick Action Buttons (not in a sub-mode) ── */}
            {inputMode === 'keyboard' ? null : inputMode === 'tofu' ? null : null}
          </div>

          {/* Floating action buttons ABOVE sheet (always visible in overlay) */}
          {inputMode !== 'keyboard' && inputMode !== 'tofu' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-md)', paddingBottom: 'var(--spacing-xl)', paddingTop: 'var(--spacing-md)' }}>
              {/* Tofu purchase row */}
              <div style={{ width: '90%', maxWidth: '360px', background: 'rgba(26,26,36,0.95)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', border: '1px solid var(--accent-tofu)' }} onClick={e => e.stopPropagation()}>
                <p style={{ color: 'var(--accent-tofu)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><Box size={16} /> Beli Tahu</p>
                <div className="flex gap-sm">
                  {(['Besar', 'Putih', 'Kuning'] as const).map(t => (
                    <button key={t} className="btn btn-surface" style={{ flex: 1, flexDirection: 'column', gap: '2px' }} onClick={() => setInputMode('tofu')}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{t === 'Besar' ? '9k' : '6k'}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mic + Camera + Keyboard row */}
              <div className="flex gap-md items-center" onClick={e => e.stopPropagation()}>
                <button id="btn-camera" className="btn btn-surface" style={{ width: '60px', height: '60px', borderRadius: '50%', padding: 0 }}><Camera size={26} /></button>
                <button
                  id="btn-mic-main"
                  className="btn btn-surface"
                  style={{ width: '72px', height: '72px', borderRadius: '50%', padding: 0, background: 'rgba(0,242,254,0.1)', border: '2px solid var(--primary-color)', color: 'var(--primary-color)' }}
                  onClick={handleMic}
                >
                  <Mic size={32} />
                </button>
                <button id="btn-keyboard" className="btn btn-surface" style={{ width: '60px', height: '60px', borderRadius: '50%', padding: 0 }} onClick={() => setInputMode('keyboard')}><Keyboard size={26} /></button>
              </div>

              {/* Close */}
              <button id="btn-close-overlay" className="btn btn-surface" style={{ borderRadius: 'var(--radius-full)', padding: '10px 28px' }} onClick={closeOverlay}>
                <X size={18} /> Tutup
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Budget Feedback Toast ───────────────────────────── */}
      {feedback && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-lg)' }}
          onClick={() => setFeedback(null)}
        >
          <div className="glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '340px', padding: 'var(--spacing-lg)', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <CheckCircle2 size={40} color="var(--accent-income)" style={{ margin: '0 auto var(--spacing-sm)' }} />
            <p style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '4px' }}>Tersimpan!</p>
            <p style={{ color: 'var(--accent-expense)', fontWeight: 600, fontSize: '1.4rem', marginBottom: 'var(--spacing-md)' }}>-{rp(feedback.expenseAmount)}</p>
            <p className="text-small" style={{ marginBottom: 'var(--spacing-md)' }}>{feedback.expenseTitle}</p>

            {feedback.limit > 0 && (
              <div style={{ background: 'var(--surface-color-light)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
                <p className="text-small" style={{ marginBottom: '6px' }}>{feedback.categoryName}</p>
                <div className="flex justify-between">
                  <span className="text-small">Terpakai</span>
                  <span style={{ fontWeight: 600 }}>{rp(feedback.spent)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-small">Sisa Budget</span>
                  <span style={{ fontWeight: 600, color: feedback.spent >= feedback.limit ? 'var(--accent-expense)' : 'var(--accent-income)' }}>
                    {rp(Math.max(0, feedback.limit - feedback.spent))}
                  </span>
                </div>
                <div style={{ background: 'var(--border-color)', borderRadius: '6px', height: '6px', marginTop: '8px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (feedback.spent / feedback.limit) * 100)}%`, background: feedback.spent >= feedback.limit ? 'var(--accent-expense)' : feedback.categoryColor, borderRadius: '6px' }} />
                </div>
                {feedback.spent >= feedback.limit && (
                  <p style={{ color: 'var(--accent-expense)', fontWeight: 600, marginTop: '6px', fontSize: '0.85rem' }}>⚠️ Budget habis!</p>
                )}
              </div>
            )}

            {feedback.limit === 0 && (
              <div style={{ background: 'var(--surface-color-light)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
                <p className="text-small">Stok tahu diperbarui ✓</p>
              </div>
            )}

            <button className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--spacing-md)' }} onClick={() => setFeedback(null)}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensePage;
