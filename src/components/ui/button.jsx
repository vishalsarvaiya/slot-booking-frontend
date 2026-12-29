import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold leading-none tracking-[-0.01em] outline-none transition-[transform,background-color,border-color,box-shadow,color] duration-200 focus-visible:ring-[3px] focus-visible:ring-pine/35 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-[0.55] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          'border border-transparent bg-pine text-cream shadow-sm hover:-translate-y-px hover:bg-pine-hover hover:shadow-[0_10px_22px_-12px_rgba(22,34,30,0.5)] active:translate-y-0 active:shadow-none',
        accent:
          'border border-transparent bg-clay text-cream shadow-sm hover:-translate-y-px hover:bg-clay-hover hover:shadow-[0_10px_22px_-12px_rgba(22,34,30,0.5)] active:translate-y-0 active:shadow-none',
        secondary:
          'border border-transparent bg-pine-soft text-pine hover:-translate-y-px hover:bg-[#d4e7dd] active:translate-y-0',
        outline:
          'border border-line-strong bg-transparent text-ink-soft hover:border-ink-soft hover:bg-cream/85',
      },
      size: {
        default: 'min-h-[46px] px-5 py-3 text-[0.93rem]',
        sm: 'min-h-[38px] px-3.5 py-2 text-[0.83rem]',
        lg: 'min-h-[52px] px-6 py-3.5 text-[0.99rem]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button };
