import * as React from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ src, alt, size = 'md', className }: AvatarProps) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <div className={cn('relative flex-shrink-0', sizes[size], className)}>
      {src ? (
        <img
          src={src}
          alt={alt || 'Avatar'}
          className="aspect-square object-cover rounded-full"
        />
      ) : (
        <div className="flex items-center justify-center bg-primary text-white rounded-full font-medium text-sm">
          {alt ? alt.charAt(0).toUpperCase() : '?'}
        </div>
      )}
    </div>
  );
}
