import { useEffect, useRef, useState } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  options: Array<{
    label: string;
    onClick: () => void;
    danger?: boolean;
  }>;
  onClose: () => void;
}

export function ContextMenu({ x, y, options, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsVisible(false);
        setTimeout(onClose, 200);
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <>
      <div
        onClick={() => {
          setIsVisible(false);
          setTimeout(onClose, 200);
        }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      />
      <div
        ref={menuRef}
        style={{
          position: 'fixed',
          left: `${x}px`,
          top: `${y}px`,
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '12px',
          padding: '8px',
          minWidth: '200px',
          zIndex: 101,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.6)',
          transform: isVisible ? 'scale(1)' : 'scale(0.95)',
          opacity: isVisible ? 1 : 0,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {options.map((option, index) => (
          <div
            key={index}
            onClick={() => {
              option.onClick();
              setIsVisible(false);
              setTimeout(onClose, 200);
            }}
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              color: option.danger ? '#ff5555' : 'white',
              transition: 'all 0.15s ease',
              fontWeight: '500',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = option.danger ? 'rgba(255, 85, 85, 0.1)' : '#2a2a2a';
              e.currentTarget.style.transform = 'translateX(4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            {option.label}
          </div>
        ))}
      </div>
    </>
  );
}