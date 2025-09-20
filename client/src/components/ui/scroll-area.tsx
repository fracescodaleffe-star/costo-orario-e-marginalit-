import * as React from 'react';
import { cn } from '../../lib/utils';

type ScrollAreaProps = React.HTMLAttributes<HTMLDivElement> & {
  orientation?: 'vertical' | 'horizontal';
};

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(({ className, orientation = 'vertical', ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'relative overflow-auto rounded-md border border-transparent',
      orientation === 'vertical' ? 'max-h-[400px]' : 'max-w-full',
      className
    )}
    {...props}
  />
));
ScrollArea.displayName = 'ScrollArea';
