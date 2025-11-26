import type { CSSProperties, ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  type?: 'button' | 'submit';
}

export function Button({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
}: ButtonProps) {
  const baseStyles: CSSProperties = {
    border: 'none',
    borderRadius: '12px',
    fontWeight: '600',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    position: 'relative',
    overflow: 'hidden',
  };

  const variantStyles: Record<string, CSSProperties> = {
    primary: {
      backgroundColor: 'white',
      color: '#0a0a0a',
    },
    secondary: {
      backgroundColor: '#2a2a2a',
      color: 'white',
      border: '1px solid #444',
    },
    danger: {
      backgroundColor: '#ff5555',
      color: 'white',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#888',
    },
  };

  const sizeStyles: Record<string, CSSProperties> = {
    sm: { padding: '8px 16px', fontSize: '13px' },
    md: { padding: '12px 20px', fontSize: '14px' },
    lg: { padding: '16px 28px', fontSize: '16px' },
  };

  const hoverStyles: CSSProperties = !disabled
    ? {
        transform: 'translateY(-1px)',
        boxShadow: variant === 'primary' ? '0 8px 20px rgba(255, 255, 255, 0.2)' : '0 8px 20px rgba(0, 0, 0, 0.4)',
      }
    : {};

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="ripple"
      style={{
        ...baseStyles,
        ...variantStyles[variant],
        ...sizeStyles[size],
      }}
      onMouseEnter={(e) => {
        if (!disabled && variant !== 'ghost') {
          Object.assign(e.currentTarget.style, hoverStyles);
        }
        if (variant === 'ghost') {
          e.currentTarget.style.backgroundColor = '#2a2a2a';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        if (variant === 'ghost') {
          e.currentTarget.style.backgroundColor = 'transparent';
        }
      }}
    >
      {children}
    </button>
  );
}