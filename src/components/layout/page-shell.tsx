import { useEffect, type ReactNode } from 'react';
import { ChakraEmblem, Shanku, Thiruman } from '@/components/emblems/emblems';

interface PageShellProps {
  title: string;
  lead?: string;
  children: ReactNode;
}

export const PageShell = ({ title, lead, children }: PageShellProps) => {
  useEffect(() => {
    document.title = `${title} · Vaikuntha Calendar`;
    return () => {
      document.title = 'Vaikuntha Calendar';
    };
  }, [title]);

  return (
    <div className="relative z-10 mx-auto min-h-[100vh] min-h-[100svh] w-full max-w-[1300px] px-3 pb-[var(--space-section)] pt-[calc(var(--header-h)+28px)] md:px-6">
      <header className="mx-auto max-w-3xl text-center">
        <div className="flex items-end justify-center gap-4" aria-hidden="true">
          <Shanku className="h-12 w-auto md:h-14" />
          <Thiruman className="h-14 w-auto md:h-16" />
          <ChakraEmblem className="h-12 w-auto md:h-14" />
        </div>
        <h1 className="text-gold-sheen mt-4 text-balance font-display text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
        {lead ? <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-ink/90 md:text-base">{lead}</p> : null}
        <div className="kolam-strip mx-auto mt-6 max-w-md" aria-hidden="true" />
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
};

export const PageLoader = () => (
  <div className="relative z-10 grid min-h-[100vh] min-h-[100svh] place-items-center pt-[var(--header-h)]" role="status" aria-label="Loading">
    <span className="chakra-disc chakra-disc--fast block w-16" style={{ backgroundImage: 'var(--chakra-gold)' }} />
  </div>
);
