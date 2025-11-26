import { useState, useEffect } from 'react';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  totalTokens: { input: number; output: number };
  totalCost: number;
}

interface AnalyticsStats {
  total: { cost: number; inputTokens: number; outputTokens: number; messages: number };
  last3Days: { cost: number; inputTokens: number; outputTokens: number; messages: number };
  thisWeek: { cost: number; inputTokens: number; outputTokens: number; messages: number };
  thisMonth: { cost: number; inputTokens: number; outputTokens: number; messages: number };
  lastResetAt: string | null;
}

// Confirmation Dialog Component
interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDialog({ isOpen, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onCancel}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          zIndex: 300,
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Dialog */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '12px',
          padding: '24px',
          width: '400px',
          zIndex: 301,
        }}
      >
        <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: '600', color: 'white' }}>
          ⚠️ Potvrď akciu
        </h3>
        <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#ccc', lineHeight: '1.5' }}>
          Naozaj chceš vynulovať všetky štatistiky?
          <br />
          <br />
          Chaty zostanú zachované, vymažú sa len čísla.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#2a2a2a',
              color: 'white',
              border: '1px solid #444',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#333')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2a2a2a')}
          >
            Zrušiť
          </button>
          <button
            onClick={onConfirm}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#b91c1c')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
          >
            Vynulovať
          </button>
        </div>
      </div>
    </>
  );
}

// Main Settings Component
export function Settings({ isOpen, onClose }: SettingsProps) {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Načítaj štatistiky z backendu
  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/analytics/radovan');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('❌ Chyba pri načítaní štatistík:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setShowConfirm(false); // Zavri dialog

    setResetting(true);
    try {
      const response = await fetch('http://localhost:3001/api/analytics/radovan/reset', {
        method: 'POST',
      });

      if (response.ok) {
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      console.error('❌ Reset error:', error);
    } finally {
      setResetting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          zIndex: 200,
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) scale(1)',
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '16px',
          padding: '32px',
          minWidth: '500px',
          maxWidth: '90vw',
          maxHeight: '80vh',
          overflowY: 'auto',
          zIndex: 201,
          animation: 'scaleIn 0.2s ease-out forwards',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: 'white' }}>
            ⚙️ Nastavenia
          </h2>
          <button
            onClick={onClose}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#888',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px 8px',
            }}
          >
            ×
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
            Načítavam štatistiky...
          </div>
        ) : stats ? (
          <>
            {/* Štatistiky */}
            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'white', marginBottom: '16px' }}>
                📊 Štatistiky
              </h3>

              {/* Celkovo */}
              <StatBlock
                title="💰 Celkovo (all-time)"
                cost={stats.total.cost}
                tokens={stats.total.inputTokens + stats.total.outputTokens}
                messages={stats.total.messages}
              />

              {/* Posledné 3 dni */}
              <StatBlock
                title="📅 Posledné 3 dni"
                cost={stats.last3Days.cost}
                tokens={stats.last3Days.inputTokens + stats.last3Days.outputTokens}
                messages={stats.last3Days.messages}
              />

              {/* Tento týždeň */}
              <StatBlock
                title="📅 Tento týždeň"
                cost={stats.thisWeek.cost}
                tokens={stats.thisWeek.inputTokens + stats.thisWeek.outputTokens}
                messages={stats.thisWeek.messages}
              />

              {/* Tento mesiac */}
              <StatBlock
                title="📅 Tento mesiac"
                cost={stats.thisMonth.cost}
                tokens={stats.thisMonth.inputTokens + stats.thisMonth.outputTokens}
                messages={stats.thisMonth.messages}
              />

              {stats.lastResetAt && (
                <p style={{ fontSize: '12px', color: '#666', marginTop: '16px' }}>
                  Posledný reset: {new Date(stats.lastResetAt).toLocaleString('sk-SK')}
                </p>
              )}
            </div>

            {/* Separator */}
            <div style={{ height: '1px', backgroundColor: '#333', margin: '24px 0' }} />

            {/* Reset Button */}
            <button
              onClick={() => setShowConfirm(true)}
              disabled={resetting}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: resetting ? '#444' : '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: resetting ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (!resetting) e.currentTarget.style.backgroundColor = '#b91c1c';
              }}
              onMouseLeave={(e) => {
                if (!resetting) e.currentTarget.style.backgroundColor = '#dc2626';
              }}
            >
              {resetting ? '⏳ Resetujem...' : '🔄 Resetovať štatistiky'}
            </button>

            <p style={{ fontSize: '13px', color: '#666', marginTop: '8px', textAlign: 'center' }}>
              Vymaže len čísla, chaty zostanú zachované
            </p>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
            Štatistiky sa nenačítali
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onConfirm={handleReset}
        onCancel={() => setShowConfirm(false)}
      />

      <style>
        {`
          @keyframes scaleIn {
            0% { 
              transform: translate(-50%, -50%) scale(0.95);
              opacity: 0;
            }
            100% { 
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
          }
        `}
      </style>
    </>
  );
}

// Helper komponent pre stat bloky
function StatBlock({ title, cost, tokens, messages }: { title: string; cost: number; tokens: number; messages: number }) {
  const formatTokens = (t: number) => {
    if (t >= 1000000) return `${(t / 1000000).toFixed(2)}M`;
    if (t >= 1000) return `${(t / 1000).toFixed(1)}K`;
    return t.toString();
  };

  return (
    <div
      style={{
        padding: '16px',
        backgroundColor: '#2a2a2a',
        borderRadius: '8px',
        marginBottom: '12px',
      }}
    >
      <div style={{ fontSize: '14px', fontWeight: '600', color: '#888', marginBottom: '8px' }}>
        {title}
      </div>
      <div style={{ fontSize: '20px', fontWeight: '700', color: 'white', marginBottom: '4px' }}>
        ${cost.toFixed(4)}
      </div>
      <div style={{ fontSize: '13px', color: '#666' }}>
        {formatTokens(tokens)} tokenov • {messages} správ
      </div>
    </div>
  );
}