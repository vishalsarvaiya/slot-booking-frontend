export function Brand({ onDark = false }) {
  return (
    <span className={`brand${onDark ? ' brand--onDark' : ''}`}>
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" fill="currentColor" />
        <rect className="brand__cell" x="8" y="8" width="6" height="6" rx="2" />
        <rect className="brand__cell" x="18" y="8" width="6" height="6" rx="2" opacity="0.45" />
        <rect className="brand__accent" x="8" y="18" width="16" height="6" rx="2" />
      </svg>
      <span>Slotwise</span>
    </span>
  );
}
