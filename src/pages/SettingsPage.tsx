import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Shield, ArrowLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SettingsPage: FC = () => {
  const navigate = useNavigate();
  const { tofuBuyers, kosRentals } = useApp();

  return (
    <div>
      <div className="flex items-center gap-md" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <button onClick={() => navigate(-1)} className="btn btn-surface" style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }}>
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-h1">Settings</h1>
      </div>

      {/* Budget link */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-sm)' }}>Budget</h3>
        <button className="glass-panel flex items-center justify-between" style={{ width: '100%', border: 'none', cursor: 'pointer' }} onClick={() => navigate('/budget')}>
          <span>Kelola Kategori Budget</span>
          <ChevronRight size={18} color="var(--text-secondary)" />
        </button>
      </div>

      {/* Kos Rentals info */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-sm)' }}>Penyewa Kos</h3>
        <div className="flex flex-col gap-sm">
          {kosRentals.map(k => (
            <div key={k.id} className="glass-panel flex justify-between items-center">
              <div>
                <p style={{ fontWeight: 600 }}>{k.tenant}</p>
                <p className="text-small">{k.room} • Rp {k.monthlyRent.toLocaleString('id-ID')}/bulan</p>
              </div>
              <ChevronRight size={18} color="var(--text-secondary)" />
            </div>
          ))}
        </div>
      </div>

      {/* Tofu buyers info */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <h3 className="text-h3" style={{ marginBottom: 'var(--spacing-sm)' }}>Pembeli Tahu ({tofuBuyers.length})</h3>
        <p className="text-small" style={{ marginBottom: 'var(--spacing-sm)' }}>Atur harga dan tipe dari halaman Tofu Tracking.</p>
        <div className="flex flex-col gap-sm">
          {tofuBuyers.map(b => (
            <div key={b.id} className="glass-panel flex justify-between items-center" style={{ padding: '10px var(--spacing-md)' }}>
              <span style={{ fontWeight: 600 }}>{b.name}</span>
              <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: b.type === 'beli_putus' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: b.type === 'beli_putus' ? 'var(--accent-income)' : 'var(--accent-tofu)', fontWeight: 600 }}>
                {b.type === 'beli_putus' ? 'Beli Putus' : 'Kongsinyasi'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Other settings */}
      <div className="flex flex-col gap-sm">
        <button className="glass-panel flex items-center justify-between" style={{ width: '100%', border: 'none', cursor: 'pointer' }}>
          <div className="flex items-center gap-md"><Bell size={18} /><span>Notifikasi</span></div>
          <ChevronRight size={18} color="var(--text-secondary)" />
        </button>
        <button className="glass-panel flex items-center justify-between" style={{ width: '100%', border: 'none', cursor: 'pointer' }}>
          <div className="flex items-center gap-md"><Shield size={18} /><span>Ganti PIN</span></div>
          <ChevronRight size={18} color="var(--text-secondary)" />
        </button>
        <button className="glass-panel flex items-center justify-between" style={{ width: '100%', border: 'none', cursor: 'pointer' }}>
          <div className="flex items-center gap-md"><User size={18} /><span>Tentang Aplikasi</span></div>
          <ChevronRight size={18} color="var(--text-secondary)" />
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
