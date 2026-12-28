import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ChartContainerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export function ChartContainer({
  title,
  description,
  children,
  className,
}: ChartContainerProps) {
  return (
    <div className={cn('bg-card border border-border rounded-2xl p-6', className)}>
      {title && (
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="h-[300px] w-full">{children}</div>
    </div>
  );
}
