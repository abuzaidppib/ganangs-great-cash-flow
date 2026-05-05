import { useState } from 'react';
import type { FC } from 'react';
import { Package, Truck, RotateCcw, X, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
type TofuJenis = 'besar' | 'putih' | 'kuning';

interface DistribusiEntry {
  besar: number; putih: number; kuning: number;
}

const TofuPage: FC = () => {
  const { tofuStock, setTofuStock, tofuBuyers, setTofuBuyers, addTransaction } = useApp();

  const [distModal, setDistModal] = useState<string | null>(null); // buyer id
  const [returModal, setReturModal] = useState<string | null>(null);
  const [distEntry, setDistEntry] = useState<DistribusiEntry>({ besar: 0, putih: 0, kuning: 0 });

  const [showBuyerDetail, setShowBuyerDetail] = useState<string | null>(null);

  const handleDistribusi = () => {
    if (!distModal) return;
    const { besar, putih, kuning } = distEntry;
    // Move from baru/lama stock to distributed
    setTofuStock(prev => ({
      baru: {
        besar: Math.max(0, prev.baru.besar - besar),
        putih: Math.max(0, prev.baru.putih - putih),
        kuning: Math.max(0, prev.baru.kuning - kuning),
      },
      lama: prev.lama,
      rusak: prev.rusak,
    }));
    setDistModal(null);
    setDistEntry({ besar: 0, putih: 0, kuning: 0 });
  };

  const handleRetur = () => {
    if (!returModal) return;
    const { besar, putih, kuning } = distEntry;
    // Returned tofu becomes "lama"
    setTofuStock(prev => ({
      ...prev,
      lama: {
        besar: prev.lama.besar + besar,
        putih: prev.lama.putih + putih,
        kuning: prev.lama.kuning + kuning,
      }
    }));
    setReturModal(null);
    setDistEntry({ besar: 0, putih: 0, kuning: 0 });
  };

  const handleMarkRusak = (jenis: TofuJenis, qty: number) => {
    setTofuStock(prev => ({
      ...prev,
      lama: { ...prev.lama, [jenis]: Math.max(0, prev.lama[jenis] - qty) },
      rusak: { ...prev.rusak, [jenis]: prev.rusak[jenis] + qty },
    }));
  };

  const handleSaleBuyer = (buyerId: string) => {
    const buyer = tofuBuyers.find(b => b.id === buyerId);
    if (!buyer) return;
    const { besar, putih, kuning } = distEntry;
    const bruto = besar * buyer.hargaBesar + putih * buyer.hargaPutih + kuning * buyer.hargaKuning;
    const cost = besar * 9000 + putih * 6000 + kuning * 6000;
    const profit = bruto - cost;

    addTransaction({
      title: `Penjualan Tahu — ${buyer.name}`,
      amount: profit,
      date: new Date().toISOString().split('T')[0],
      category: 'income',
      type: 'income',
      subtype: 'tofu',
    });
    setDistModal(null);
    setDistEntry({ besar: 0, putih: 0, kuning: 0 });
  };

  return (
    <div>
      <h1 className="text-h1" style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--accent-tofu)' }}>Tofu Tracking</h1>

      {/* ── Inventory ──────────────────────────── */}
      <div className="glass-panel" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 'var(--spacing-md)' }}>
          <h2 className="text-h3 flex items-center gap-sm"><Package size={18} /> Stok Tahu</h2>
        </div>

        {/* Header row */}
        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr 1fr', gap: '4px', marginBottom: '6px' }}>
          <span className="text-small" />
          <span className="text-small" style={{ textAlign: 'center' }}>Besar</span>
          <span className="text-small" style={{ textAlign: 'center' }}>Putih</span>
          <span className="text-small" style={{ textAlign: 'center' }}>Kuning</span>
        </div>

        {(['baru', 'lama', 'rusak'] as const).map(type => (
          <div key={type} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr 1fr', gap: '4px', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
            <span style={{ color: type === 'baru' ? 'var(--primary-color)' : type === 'lama' ? 'var(--accent-tofu)' : 'var(--accent-expense)', fontWeight: 600, textTransform: 'capitalize', fontSize: '0.9rem' }}>
              {type}
            </span>
            {(['besar', 'putih', 'kuning'] as TofuJenis[]).map(jenis => (
              <div key={jenis} style={{ textAlign: 'center' }}>
                <input
                  type="number"
                  value={tofuStock[type][jenis]}
                  onChange={e => setTofuStock(prev => ({ ...prev, [type]: { ...prev[type], [jenis]: parseInt(e.target.value || '0', 10) } }))}
                  style={{ width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px', padding: '6px', textAlign: 'center', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            ))}
          </div>
        ))}

        {/* Lama → Rusak quick action */}
        <div style={{ marginTop: 'var(--spacing-sm)' }}>
          <p className="text-small" style={{ marginBottom: '6px' }}>Tandai Stok Lama → Rusak:</p>
          <div className="flex gap-sm">
            {(['besar', 'putih', 'kuning'] as TofuJenis[]).map(jenis => (
              <button key={jenis} onClick={() => handleMarkRusak(jenis, tofuStock.lama[jenis])} className="btn btn-surface" style={{ flex: 1, fontSize: '0.75rem', padding: '6px', color: 'var(--accent-expense)' }} disabled={tofuStock.lama[jenis] === 0}>
                {jenis} ({tofuStock.lama[jenis]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Distribution ───────────────────────── */}
      <div>
        <h2 className="text-h3 flex items-center gap-sm" style={{ marginBottom: 'var(--spacing-md)' }}>
          <Truck size={18} /> Distribusi & Penjualan
        </h2>

        <div className="flex flex-col gap-sm">
          {tofuBuyers.map(buyer => (
            <div key={buyer.id} className="glass-panel">
              <div className="flex justify-between items-center">
                <div>
                  <span style={{ fontWeight: 600 }}>{buyer.name}</span>
                  <span style={{ marginLeft: '8px', fontSize: '0.72rem', padding: '2px 8px', borderRadius: '12px', fontWeight: 600, background: buyer.type === 'beli_putus' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: buyer.type === 'beli_putus' ? 'var(--accent-income)' : 'var(--accent-tofu)' }}>
                    {buyer.type === 'beli_putus' ? 'Beli Putus' : 'Kongsinyasi'}
                  </span>
                </div>
                <button onClick={() => setShowBuyerDetail(showBuyerDetail === buyer.id ? null : buyer.id)} className="btn btn-surface" style={{ padding: '4px', borderRadius: '8px' }}>
                  <ChevronDown size={16} style={{ transform: showBuyerDetail === buyer.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
              </div>

              {/* Detail / price edit section */}
              {showBuyerDetail === buyer.id && (
                <div style={{ marginTop: 'var(--spacing-sm)', paddingTop: 'var(--spacing-sm)', borderTop: '1px solid var(--border-color)' }}>
                  <p className="text-small" style={{ marginBottom: '6px' }}>Harga jual:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                    {(['besar', 'putih', 'kuning'] as TofuJenis[]).map(jenis => (
                      <div key={jenis}>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'capitalize', marginBottom: '2px' }}>{jenis}</p>
                        <input
                          type="number"
                          value={buyer[`harga${jenis.charAt(0).toUpperCase()}${jenis.slice(1)}` as keyof typeof buyer] as number}
                          onChange={e => setTofuBuyers(prev => prev.map(b => b.id === buyer.id ? { ...b, [`harga${jenis.charAt(0).toUpperCase()}${jenis.slice(1)}`]: parseInt(e.target.value || '0', 10) } : b))}
                          style={{ width: '100%', background: 'var(--surface-color-light)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px', padding: '6px', fontSize: '0.85rem', outline: 'none', textAlign: 'center' }}
                        />
                      </div>
                    ))}
                  </div>
                  {/* Toggle type */}
                  <button
                    onClick={() => setTofuBuyers(prev => prev.map(b => b.id === buyer.id ? { ...b, type: b.type === 'beli_putus' ? 'kongsinyasi' : 'beli_putus' } : b))}
                    className="btn btn-surface"
                    style={{ width: '100%', fontSize: '0.8rem', marginBottom: '8px' }}
                  >
                    Ganti ke: {buyer.type === 'beli_putus' ? 'Kongsinyasi' : 'Beli Putus'}
                  </button>
                </div>
              )}

              <div className="flex gap-sm" style={{ marginTop: '8px' }}>
                <button className="btn btn-surface" style={{ flex: 1, fontSize: '0.8rem' }} onClick={() => { setDistModal(buyer.id); setDistEntry({ besar: 0, putih: 0, kuning: 0 }); }}>
                  <Truck size={14} /> Distribusi
                </button>
                {buyer.type === 'kongsinyasi' && (
                  <button className="btn btn-surface" style={{ flex: 1, fontSize: '0.8rem', color: 'var(--accent-tofu)' }} onClick={() => { setReturModal(buyer.id); setDistEntry({ besar: 0, putih: 0, kuning: 0 }); }}>
                    <RotateCcw size={14} /> Retur
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Distribusi Modal ─────────────────────── */}
      {distModal && (() => {
        const buyer = tofuBuyers.find(b => b.id === distModal);
        if (!buyer) return null;
        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setDistModal(null)}>
            <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
                <h3 className="text-h3">Distribusi ke {buyer.name}</h3>
                <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setDistModal(null)}><X size={18} /></button>
              </div>
              {(['besar', 'putih', 'kuning'] as TofuJenis[]).map(jenis => (
                <div key={jenis} className="flex items-center gap-md" style={{ marginBottom: 'var(--spacing-sm)' }}>
                  <span style={{ width: '55px', fontWeight: 600, textTransform: 'capitalize', fontFamily: 'var(--font-heading)' }}>{jenis}</span>
                  <input type="number" value={distEntry[jenis] || ''} placeholder="0" onChange={e => setDistEntry(prev => ({ ...prev, [jenis]: parseInt(e.target.value || '0', 10) }))} style={inputStyle} />
                  <span className="text-small" style={{ width: '75px', textAlign: 'right' }}>Stok: {tofuStock.baru[jenis] + tofuStock.lama[jenis]}</span>
                </div>
              ))}
              <p className="text-small" style={{ marginBottom: 'var(--spacing-md)' }}>
                Estimasi bruto: {rp(distEntry.besar * buyer.hargaBesar + distEntry.putih * buyer.hargaPutih + distEntry.kuning * buyer.hargaKuning)} • 
                Profit: {rp(distEntry.besar * (buyer.hargaBesar - 9000) + distEntry.putih * (buyer.hargaPutih - 6000) + distEntry.kuning * (buyer.hargaKuning - 6000))}
              </p>
              <div className="flex gap-sm">
                <button className="btn btn-surface" style={{ flex: 1, height: '52px' }} onClick={handleDistribusi}>Distribusikan</button>
                <button className="btn btn-primary" style={{ flex: 1, height: '52px' }} onClick={() => handleSaleBuyer(buyer.id)}>Catat Penjualan</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Retur Modal ─────────────────────────── */}
      {returModal && (() => {
        const buyer = tofuBuyers.find(b => b.id === returModal);
        if (!buyer) return null;
        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }} onClick={() => setReturModal(null)}>
            <div className="animate-slide-up" style={{ background: 'var(--surface-color)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--spacing-lg)', width: '100%', maxWidth: '480px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-md)' }}>
                <h3 className="text-h3" style={{ color: 'var(--accent-tofu)' }}>Retur dari {buyer.name}</h3>
                <button className="btn btn-surface" style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }} onClick={() => setReturModal(null)}><X size={18} /></button>
              </div>
              <p className="text-small" style={{ marginBottom: 'var(--spacing-md)' }}>Tahu yang tidak laku akan masuk ke Stok Lama</p>
              {(['besar', 'putih', 'kuning'] as TofuJenis[]).map(jenis => (
                <div key={jenis} className="flex items-center gap-md" style={{ marginBottom: 'var(--spacing-sm)' }}>
                  <span style={{ width: '55px', fontWeight: 600, textTransform: 'capitalize', fontFamily: 'var(--font-heading)' }}>{jenis}</span>
                  <input type="number" value={distEntry[jenis] || ''} placeholder="0" onChange={e => setDistEntry(prev => ({ ...prev, [jenis]: parseInt(e.target.value || '0', 10) }))} style={inputStyle} />
                </div>
              ))}
              <button className="btn btn-primary" style={{ width: '100%', height: '52px' }} onClick={handleRetur}>Simpan Retur</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  flex: 1, background: 'var(--surface-color-light)', border: '1px solid var(--border-color)',
  color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '10px 14px',
  fontSize: '1rem', fontFamily: 'var(--font-body)', outline: 'none',
};

export default TofuPage;
