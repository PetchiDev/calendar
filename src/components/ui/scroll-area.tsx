import type { ReactNode } from 'react';
import * as RadixScrollArea from '@radix-ui/react-scroll-area';

export const ScrollArea = ({ children, className }: { children: ReactNode; className?: string }) => (
  <RadixScrollArea.Root type="hover" className={`overflow-hidden ${className ?? ''}`}>
    <RadixScrollArea.Viewport className="h-full w-full overscroll-contain">
      {children}
    </RadixScrollArea.Viewport>
    <RadixScrollArea.Scrollbar orientation="vertical" className="flex w-2 touch-none select-none p-[1px]">
      <RadixScrollArea.Thumb className="scroll-thumb relative flex-1" />
    </RadixScrollArea.Scrollbar>
  </RadixScrollArea.Root>
);
