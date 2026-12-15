export function LogoIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="17" cy="15" r="10" fill="currentColor" />
      <rect x="15" y="23" width="4" height="11" rx="2" fill="currentColor" />
      <circle cx="29" cy="27" r="4" fill="currentColor" opacity="0.9" />
    </svg>
  );
}
