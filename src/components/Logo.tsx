/**
 * ZStore logo — white background, pure-black geometric Z lettermark.
 * Matches the platform icon set generated in src-tauri/icons/.
 */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* White background with subtle border */}
      <rect width="100" height="100" rx="22" fill="white" />
      <rect width="100" height="100" rx="22" fill="none" stroke="#e5e7eb" strokeWidth="1" />
      {/* Top bar of Z */}
      <rect x="17" y="20" width="66" height="13" fill="black" />
      {/* Diagonal of Z (same visual weight as bars) */}
      <polygon points="55,33 83,33 45,67 17,67" fill="black" />
      {/* Bottom bar of Z */}
      <rect x="17" y="67" width="66" height="13" fill="black" />
      {/* Store dot accent */}
      <circle cx="50" cy="86" r="3.5" fill="black" opacity="0.85" />
    </svg>
  );
}

/**
 * Full wordmark — icon + "ZStore" text.
 * Use on splash screens or About dialogs.
 */
export function LogoWordmark({ height = 32 }: { height?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(height * 0.3) }}>
      <Logo size={height} />
      <span
        style={{
          fontWeight: 700,
          fontSize: Math.round(height * 0.44),
          letterSpacing: '-0.02em',
          lineHeight: 1,
          color: 'inherit',
        }}
      >
        ZStore
      </span>
    </div>
  );
}
