import { Car, Crown, Sparkles } from 'lucide-react';
import type { RideType } from '../lib/types';
import { RIDE_TYPE_CONFIG } from '../lib/types';

interface RideTypeSelectorProps {
  selected: RideType;
  onSelect: (type: RideType) => void;
  fareEstimates: Record<RideType, number>;
}

const icons: Record<RideType, React.ReactNode> = {
  economy: <Car size={22} />,
  comfort: <Sparkles size={22} />,
  premium: <Crown size={22} />,
};

export default function RideTypeSelector({ selected, onSelect, fareEstimates }: RideTypeSelectorProps) {
  const types: RideType[] = ['economy', 'comfort', 'premium'];

  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      width: '100%',
    }}>
      {types.map(type => {
        const config = RIDE_TYPE_CONFIG[type];
        const isSelected = selected === type;
        return (
          <button
            key={type}
            onClick={() => onSelect(type)}
            style={{
              flex: 1,
              padding: '16px 12px',
              borderRadius: 'var(--radius-md)',
              border: isSelected ? '2px solid var(--primary-600)' : '1.5px solid var(--border)',
              background: isSelected ? 'var(--primary-50)' : 'var(--bg)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'var(--transition)',
              transform: isSelected ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            <div style={{
              color: isSelected ? 'var(--primary-600)' : 'var(--neutral-500)',
              transition: 'var(--transition)',
            }}>
              {icons[type]}
            </div>
            <span style={{
              fontWeight: 600,
              fontSize: '13px',
              color: isSelected ? 'var(--primary-700)' : 'var(--neutral-700)',
            }}>
              {config.label}
            </span>
            <span style={{
              fontSize: '11px',
              color: 'var(--neutral-500)',
              textAlign: 'center',
            }}>
              {config.description}
            </span>
            <span style={{
              fontWeight: 700,
              fontSize: '16px',
              color: isSelected ? 'var(--primary-700)' : 'var(--neutral-800)',
            }}>
              ${fareEstimates[type].toFixed(2)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
