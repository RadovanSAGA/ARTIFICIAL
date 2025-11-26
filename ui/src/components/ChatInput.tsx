import { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        gap: '12px',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%',
      }}
    >
      <div
        style={{
          flex: 1,
          position: 'relative',
          borderRadius: '16px',
          border: `2px solid ${isFocused ? 'white' : '#333'}`,
          backgroundColor: '#0a0a0a',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: isFocused ? '0 8px 24px rgba(255, 255, 255, 0.1)' : 'none',
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Napíš správu..."
          disabled={disabled}
          rows={1}
          style={{
            width: '100%',
            padding: '16px 20px',
            border: 'none',
            fontSize: '15px',
            backgroundColor: 'transparent',
            color: 'white',
            resize: 'none',
            fontFamily: 'inherit',
            outline: 'none',
            maxHeight: '200px',
            overflowY: 'auto',
          }}
        />
      </div>

      <button
        type="submit"
        disabled={disabled || !input.trim()}
        className="ripple"
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          backgroundColor: disabled || !input.trim() ? '#333' : 'white',
          color: disabled || !input.trim() ? '#666' : '#0a0a0a',
          border: 'none',
          cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
          fontSize: '24px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (!disabled && input.trim()) {
            e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px rgba(255, 255, 255, 0.2)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1) translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        ↑
      </button>
    </form>
  );
}