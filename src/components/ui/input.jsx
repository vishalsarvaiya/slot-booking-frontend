import { cn } from '@/lib/utils';

function Input({ className, type = 'text', ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'flex h-12 w-full min-w-0 rounded-[13px] border border-line-strong bg-[#fffdf9] px-3.5 py-2.5 text-[0.95rem] leading-[1.4] text-ink outline-none transition-[border-color,box-shadow,background-color] placeholder:text-[#84908a] hover:border-[#aba18f] focus-visible:border-pine focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-pine/10 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-[#7f8a84] disabled:opacity-85 aria-invalid:border-danger aria-invalid:bg-[#fffafa] aria-invalid:focus-visible:ring-danger/10',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
