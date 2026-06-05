import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    transition: 'var(--transition)',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : undefined,
    fontFamily: 'inherit',
  };

  const sizes: Record<string, React.CSSProperties> = {
    sm: { padding: '8px 16px', fontSize: '13px' },
    md: { padding: '12px 24px', fontSize: '14px' },
    lg: { padding: '16px 32px', fontSize: '16px' },
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--primary-600)', color: '#fff' },
    secondary: { background: 'var(--neutral-100)', color: 'var(--neutral-800)', border: '1px solid var(--border)' },
    ghost: { background: 'transparent', color: 'var(--primary-600)' },
    danger: { background: 'var(--error-500)', color: '#fff' },
  };

  return (
    <button
      disabled={disabled}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      onMouseEnter={e => {
        if (disabled) return;
        const el = e.currentTarget;
        if (variant === 'primary') el.style.background = 'var(--primary-700)';
        else if (variant === 'secondary') el.style.background = 'var(--neutral-200)';
        else if (variant === 'danger') el.style.background = 'var(--error-700)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        if (variant === 'primary') el.style.background = 'var(--primary-600)';
        else if (variant === 'secondary') el.style.background = 'var(--neutral-100)';
        else if (variant === 'danger') el.style.background = 'var(--error-500)';
      }}
      {...props}
    >
      {children}
    </button>
  );
}
