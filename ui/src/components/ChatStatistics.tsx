interface ChatStatisticsProps {
  chatTokens: { input: number; output: number };
  chatCost: number;
  isVisible: boolean;
}

export function ChatStatistics({ chatTokens, chatCost, isVisible }: ChatStatisticsProps) {
  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '70px',
        left: 0,
        width: '280px',
        backgroundColor: '#1a1a1a',
        borderTop: '1px solid #333',
        borderRight: '1px solid #333',
        padding: '16px',
        zIndex: 60,
      }}
    >
      <div style={{ fontSize: '12px', fontWeight: '600', color: '#888', marginBottom: '12px' }}>
        ŠTATISTIKY CHATU
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span style={{ color: '#888' }}>📊 Input:</span>
          <span style={{ color: 'white', fontWeight: '600' }}>
            {chatTokens.input.toLocaleString()}
          </span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span style={{ color: '#888' }}>📊 Output:</span>
          <span style={{ color: 'white', fontWeight: '600' }}>
            {chatTokens.output.toLocaleString()}
          </span>
        </div>

        <div style={{ height: '1px', backgroundColor: '#333', margin: '8px 0' }} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
          <span style={{ color: '#888' }}>💰 Cena:</span>
          <span style={{ color: '#4ade80', fontWeight: '700' }}>
            ${chatCost.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
}