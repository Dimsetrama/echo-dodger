interface HUDProps {
  time: number;
  isPlaying: boolean;
}

export default function HUD({ time, isPlaying }: HUDProps) {
  if (!isPlaying) {
    return null;
  }

  // By using inline styles, we override any conflicting CSS from other files.
  // This is the most reliable way to ensure the timer is visible and positioned correctly.
  return (
    <div 
      style={{
        position: 'fixed',
        top: '1.5rem', // approx 24px from the top
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100, // A very high z-index to ensure it's on top
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: '0.5rem 1rem',
        borderRadius: '0.5rem',
        pointerEvents: 'none',
        color: 'white', // This forces the text color to be white
        fontSize: '1.5rem',
        fontWeight: 'bold',
        fontFamily: 'sans-serif',
      }}
    >
      Time: {time.toFixed(2)}
    </div>
  );
}

