export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span
      className="brand-mark"
      style={{ width: size, height: size, borderRadius: size <= 28 ? 8 : 10 }}
      aria-hidden="true"
    >
      <svg width={Math.round(size * 0.82)} height={Math.round(size * 0.82)} viewBox="0 0 64 64" fill="none">
        <path d="M10 16c9 0 16 2.5 22 7.5v30C26 48.5 19 46 10 46V16z" fill="#FFFFFF" />
        <path
          d="M54 16c-9 0-16 2.5-22 7.5v30c6-5 13-7.5 22-7.5V16z"
          fill="#C9845B"
          fillOpacity="0.22"
          stroke="#E3A57E"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <line x1="38" y1="29" x2="38" y2="41" stroke="#E3A57E" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="44" y1="24" x2="44" y2="44" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="50" y1="30" x2="50" y2="39" stroke="#E3A57E" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
