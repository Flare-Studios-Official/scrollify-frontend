import { SCROLLIFY_LOGO_DATA_URL } from '../assets/scrollifyLogoData';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({ size = 'md', showWordmark = true, className = '' }: BrandLogoProps) {
  const dimensions = {
    sm: 'h-8 w-8 rounded-[9px]',
    md: 'h-9 w-9 rounded-[10px]',
    lg: 'h-11 w-11 rounded-[12px]',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className={`${dimensions} bg-black shrink-0 overflow-hidden ring-1 ring-white/10 shadow-sm`}>
        <img
          src={SCROLLIFY_LOGO_DATA_URL}
          alt="Scrollify"
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>
      {showWordmark && (
        <span className="font-display text-[1.15rem] font-bold tracking-tight text-[var(--text-primary)]">
          SCROLLIFY
        </span>
      )}
    </div>
  );
}
