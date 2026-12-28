import * as React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

export function Card({
  className,
  children,
  padding = 'md',
  hover = false,
}: CardProps) {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={cn(
        'bg-card border border-border rounded-2xl transition-all duration-200',
        hover && 'hover:border-primary-hover hover:shadow-lg hover:shadow-primary/5',
        paddings[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export function CardHeader({
  className,
  children,
}: React.PropsWithChildren<CardHeaderProps>) {
  return (
    <div className={cn('flex flex-col space-y-1.5 pb-2', className)}>
      {children}
    </div>
  );
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export function CardTitle({
  className,
  children,
}: React.PropsWithChildren<CardTitleProps>) {
  return (
    <h3
      className={cn(
        'text-lg font-semibold text-foreground tracking-tight',
        className,
      )}
    >
      {children}
    </h3>
  );
}

export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

export function CardDescription({
  className,
  children,
}: React.PropsWithChildren<CardDescriptionProps>) {
  return (
    <p
      className={cn('text-sm text-muted-foreground', className)}
    >
      {children}
    </p>
  );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export function CardContent({
  className,
  children,
}: React.PropsWithChildren<CardContentProps>) {
  return (
    <div className={cn('pt-2', className)}>{children}</div>
  );
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export function CardFooter({
  className,
  children,
}: React.PropsWithChildren<CardFooterProps>) {
  return (
    <div
      className={cn('flex items-center pt-4 border-t border-border', className)}
    >
      {children}
    </div>
  );
}
