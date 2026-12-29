import { cn } from '@/lib/utils';

function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn(
        'flex flex-col rounded-3xl border border-line-strong/60 bg-card text-card-foreground shadow-md',
        className,
      )}
      {...props}
    />
  );
}

export { Card };
