import { cn } from '@/lib/utils';

export function Brand({ inverted = false, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 font-display text-[1.42rem] font-semibold leading-none tracking-[-0.035em]',
        inverted ? 'text-cream' : 'text-ink',
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className={cn('size-[34px] shrink-0', inverted ? 'text-cream' : 'text-pine')}
      >
        <rect x="1" y="1" width="30" height="30" rx="9" fill="currentColor" />
        <rect
          x="8"
          y="8"
          width="6"
          height="6"
          rx="2"
          className={inverted ? 'fill-pine' : 'fill-[#fffaf1]'}
        />
        <rect
          x="18"
          y="8"
          width="6"
          height="6"
          rx="2"
          opacity="0.45"
          className={inverted ? 'fill-pine' : 'fill-[#fffaf1]'}
        />
        <rect x="8" y="18" width="16" height="6" rx="2" className="fill-clay-bright" />
      </svg>
      <span>Slotwise</span>
    </span>
  );
}
