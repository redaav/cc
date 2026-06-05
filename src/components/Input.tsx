import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export default function Input({ label, error, icon, style, ...props }: InputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', ...style }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--neutral-700)' }}>{label}</label>}
      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
      }}>
        {icon && <div style={{ position: 'absolute', left: '12px', color: 'var(--neutral-400)', display: 'flex' }}>{icon}</div>}
        <input
          style={{
            width: '100%',
            padding: icon ? '12px 12px 12px 40px' : '12px 16px',
            borderRadius: 'var(--radius-md)',
            border: error ? '1.5px solid var(--error-500)' : '1px solid var(--border)',
            fontSize: '14px',
            background: 'var(--bg)',
            color: 'var(--text)',
            outline: 'none',
            transition: 'var(--transition)',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary-500)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-50)'; }}
          onBlur={e => { e.currentTarget.style.borderColor = error ? 'var(--error-500)' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
          {...props}
        />
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--error-500)' }}>{error}</span>}
    </div>
  );
}
