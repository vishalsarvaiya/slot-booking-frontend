import { cva } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'relative flex w-full items-start gap-2.5 rounded-[14px] border px-3.5 py-[0.78rem] text-[0.87rem] font-medium leading-[1.5]',
  {
    variants: {
      variant: {
        info: 'border-[#cfe2d8] bg-pine-tint text-pine',
        error: 'border-danger-line bg-danger-soft text-[#8c261e]',
        success: 'border-success-line bg-success-soft text-[#175b3f]',
        warning: 'border-warning-line bg-warning-soft text-warning',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
);

const icons = {
  info: Info,
  error: CircleAlert,
  success: CircleCheck,
  warning: TriangleAlert,
};

function Alert({ className, variant = 'info', children, ...props }) {
  const Icon = icons[variant] ?? Info;

  return (
    <div
      data-slot="alert"
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="mt-[0.14rem] size-[17px] shrink-0" aria-hidden="true" />
      <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

export { Alert };
