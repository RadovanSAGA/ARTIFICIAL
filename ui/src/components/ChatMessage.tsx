import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Message } from '../types/chat';
import { CodeBlock } from './CodeBlock';

interface ChatMessageProps {
  message: Message;
  tokenCost?: { input: number; output: number };
}

export function ChatMessage({ message, tokenCost }: ChatMessageProps) {
  const [isVisible, setIsVisible] = useState(false);
  const isUser = message.role === 'user';

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Výpočet ceny
  const calculateCost = () => {
    if (!tokenCost) return null;

    if (isUser) {
      // User správa - len input tokeny
      const cost = (tokenCost.input / 1_000_000) * 3;
      return cost.toFixed(6);
    } else {
      // Assistant správa - len output tokeny (input je 0)
      const outputCost = (tokenCost.output / 1_000_000) * 15;
      return outputCost.toFixed(6);
    }
  };

  const getTotalTokens = () => {
    if (!tokenCost) return 0;
    return tokenCost.input + tokenCost.output;
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '16px',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(10px)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <div style={{ maxWidth: '70%' }}>
        <div
          style={{
            padding: '18px 22px', // Väčší padding
            borderRadius: '16px',
            backgroundColor: isUser ? '#2a2a2a' : '#1a1a1a', // User tmavšia
            color: 'white',
            border: isUser ? '2px solid #8c2b05ff' : '1px solid #333',
            boxShadow: isUser
              ? '0 4px 12px rgba(0, 0, 0, 0.4)'
              : '0 4px 12px rgba(0, 0, 0, 0.3)',
            transition: 'all 0.3s ease',
          }}
        >
          <div style={{ fontWeight: '600', marginBottom: '8px', fontSize: '13px', opacity: 0.7 }}>
            {isUser ? 'Ty' : 'RADOVAN'}
          </div>
          
          {/* Hlavný obsah s lepším spacingom */}
          <div 
            style={{ 
              fontSize: '15px', 
              lineHeight: '1.7',
              // Pridaj spacing pre odrážky a listy
            }}
          >
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
                  ) : (
                    <code
                      style={{
                        backgroundColor: isUser ? '#1a1a1a' : '#2a2a2a',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '13px',
                        fontFamily: 'monospace',
                      }}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                ul({ children }) {
                  return (
                    <ul style={{ 
                      marginLeft: '20px', 
                      marginTop: '8px', 
                      marginBottom: '8px',
                      paddingLeft: '8px'
                    }}>
                      {children}
                    </ul>
                  );
                },
                ol({ children }) {
                  return (
                    <ol style={{ 
                      marginLeft: '20px', 
                      marginTop: '8px', 
                      marginBottom: '8px',
                      paddingLeft: '8px'
                    }}>
                      {children}
                    </ol>
                  );
                },
                li({ children }) {
                  return (
                    <li style={{ 
                      marginBottom: '4px',
                      lineHeight: '1.6'
                    }}>
                      {children}
                    </li>
                  );
                },
                p({ children }) {
                  return (
                    <p style={{ 
                      marginTop: '8px', 
                      marginBottom: '8px' 
                    }}>
                      {children}
                    </p>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Tokeny a cena úplne dole - malé písmo */}
          {tokenCost && (
            <div
              style={{
                marginTop: '12px',
                paddingTop: '8px',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '10px',
                color: '#666',
                textAlign: isUser ? 'right' : 'left',
              }}
            >
              💰 ${calculateCost()} • 📊 {getTotalTokens()} tokenov
            </div>
          )}
        </div>
      </div>
    </div>
  );
}