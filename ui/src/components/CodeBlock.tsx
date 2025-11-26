import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  language: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  return (
    <div
      style={{
        backgroundColor: '#1e1e1e',
        borderRadius: '12px',
        overflow: 'hidden',
        marginTop: '12px',
        marginBottom: '12px',
        border: '1px solid #333',
      }}
    >
      <div
        style={{
          backgroundColor: '#2a2a2a',
          padding: '8px 16px',
          borderBottom: '1px solid #333',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: '12px', color: '#888', fontWeight: '600' }}>
          {language.toUpperCase()}
        </span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          style={{
            padding: '4px 12px',
            backgroundColor: '#333',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Kopírovať
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: '16px',
          backgroundColor: '#1e1e1e',
          fontSize: '14px',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}