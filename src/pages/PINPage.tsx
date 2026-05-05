import { useState } from 'react';
import type { FC } from 'react';
import { Lock } from 'lucide-react';

interface PINPageProps {
  onAuthenticate: () => void;
}

const PINPage: FC<PINPageProps> = ({ onAuthenticate }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  // Hardcoded simple PIN for demonstration. 
  // In a real app, this should be hashed or stored securely.
  const CORRECT_PIN = '1234'; 

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError(false);
      
      if (newPin.length === 4) {
        if (newPin === CORRECT_PIN) {
          onAuthenticate();
        } else {
          setError(true);
          setTimeout(() => setPin(''), 500);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="flex flex-col items-center justify-center" style={{ minHeight: '100vh', padding: 'var(--spacing-md)' }}>
      <div className="glass-panel flex flex-col items-center" style={{ width: '100%', maxWidth: '320px', padding: 'var(--spacing-xl)' }}>
        <div style={{ marginBottom: 'var(--spacing-lg)', display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(0, 242, 254, 0.1)', padding: '16px', borderRadius: '50%' }}>
            <Lock size={32} color="var(--primary-color)" />
          </div>
        </div>
        
        <h2 className="text-h2" style={{ marginBottom: 'var(--spacing-sm)' }}>Enter PIN</h2>
        <p className="text-small" style={{ marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>
          Protecting Ganang's Treasury
        </p>

        {/* PIN Dots */}
        <div className="flex gap-sm" style={{ marginBottom: 'var(--spacing-xl)' }}>
          {[...Array(4)].map((_, i) => (
            <div 
              key={i} 
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: i < pin.length ? 'var(--primary-color)' : 'var(--surface-color-light)',
                transition: 'all 0.2s ease',
                boxShadow: i < pin.length ? '0 0 10px var(--primary-glow)' : 'none'
              }}
            />
          ))}
        </div>

        {error && <p style={{ color: 'var(--accent-expense)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>Incorrect PIN</p>}

        {/* Keypad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', width: '100%' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button 
              key={num}
              onClick={() => handleKeyPress(num.toString())}
              className="btn btn-surface"
              style={{ fontSize: '1.25rem', padding: 'var(--spacing-md)' }}
            >
              {num}
            </button>
          ))}
          <div /> {/* Empty space */}
          <button 
            onClick={() => handleKeyPress('0')}
            className="btn btn-surface"
            style={{ fontSize: '1.25rem', padding: 'var(--spacing-md)' }}
          >
            0
          </button>
          <button 
            onClick={handleDelete}
            className="btn btn-surface"
            style={{ fontSize: '1.25rem', padding: 'var(--spacing-md)', color: 'var(--accent-expense)' }}
          >
            Del
          </button>
        </div>
      </div>
    </div>
  );
};

export default PINPage;
