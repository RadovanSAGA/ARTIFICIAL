import { useEffect, useRef } from 'react';
import type { Message } from '../types/chat';
import { ChatMessage } from './ChatMessage';
import { LoadingAnimation } from './LoadingAnimation';

interface ChatWindowProps {
  messages: Message[];
  isLoading?: boolean;
}

export function ChatWindow({ messages, isLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '32px 20px',
        backgroundColor: '#0a0a0a',
        scrollBehavior: 'smooth',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {messages.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              marginTop: '20vh',
              opacity: 0,
              animation: 'fadeIn 0.8s ease forwards',
            }}
          >
            <h2
              style={{
                color: 'white',
                fontSize: '42px',
                marginBottom: '12px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, white, #888)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Ahoj! Ja som RAVAN 👋
            </h2>
          </div>
        ) : (
          messages.map((message, index) => (
            <ChatMessage key={index} message={message} tokenCost={message.tokenCost} />
          ))
        )}
        
        {isLoading && <LoadingAnimation />}
        
        <div ref={bottomRef} style={{ height: '1px' }} />
      </div>
    </div>
  );
}