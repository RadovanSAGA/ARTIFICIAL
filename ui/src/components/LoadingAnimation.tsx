export function LoadingAnimation() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '32px',
        padding: '50px 20px',
      }}
    >
      {/* DNA Helix - Jednoduchá a čistá */}
      <div style={{ position: 'relative', width: '180px', height: '35px' }}>
        {/* Horná špirála */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <div
            key={`top-${i}`}
            style={{
              position: 'absolute',
              width: '6px',
              height: '6px',
              backgroundColor: 'white',
              borderRadius: '50%',
              animation: `dnaTop 3.5s ease-in-out infinite`,
              animationDelay: `${i * 0.12}s`,
              opacity: 0,
            }}
          />
        ))}

        {/* Dolná špirála */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <div
            key={`bottom-${i}`}
            style={{
              position: 'absolute',
              width: '6px',
              height: '6px',
              backgroundColor: 'white',
              borderRadius: '50%',
              animation: `dnaBottom 3.5s ease-in-out infinite`,
              animationDelay: `${i * 0.12}s`,
              opacity: 0,
            }}
          />
        ))}

        {/* Jednoduché spojenia */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <div
            key={`connection-${i}`}
            style={{
              position: 'absolute',
              height: '1px',
              backgroundColor: 'rgba(255, 255, 255, 0.4)',
              animation: `connection 3.5s ease-in-out infinite`,
              animationDelay: `${i * 0.12}s`,
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Text */}
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '15px',
            fontWeight: '500',
            color: 'white',
            letterSpacing: '0.5px',
            animation: 'textPulse 2s ease-in-out infinite',
          }}
        >
          RAVAN premýšľa
        </div>
      </div>

      <style>
        {`
          @keyframes dnaTop {
            0% { 
              left: 0px;
              top: 17px;
              opacity: 0;
            }
            15% {
              opacity: 0.8;
            }
            25% {
              top: 5px;
            }
            50% {
              left: 90px;
              top: 17px;
            }
            75% {
              top: 29px;
            }
            85% {
              opacity: 0.8;
            }
            100% {
              left: 180px;
              top: 17px;
              opacity: 0;
            }
          }
          
          @keyframes dnaBottom {
            0% { 
              left: 0px;
              bottom: 17px;
              opacity: 0;
            }
            15% {
              opacity: 0.8;
            }
            25% {
              bottom: 5px;
            }
            50% {
              left: 90px;
              bottom: 17px;
            }
            75% {
              bottom: 29px;
            }
            85% {
              opacity: 0.8;
            }
            100% {
              left: 180px;
              bottom: 17px;
              opacity: 0;
            }
          }

          @keyframes connection {
            0% { 
              left: 3px;
              top: 17px;
              width: 0px;
              opacity: 0;
            }
            15% {
              opacity: 0.4;
            }
            50% {
              left: 87px;
              top: 17px;
              width: 12px;
            }
            85% {
              opacity: 0.4;
            }
            100% {
              left: 177px;
              top: 17px;
              width: 0px;
              opacity: 0;
            }
          }
          
          @keyframes textPulse {
            0%, 100% { 
              opacity: 0.5;
            }
            50% { 
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
}