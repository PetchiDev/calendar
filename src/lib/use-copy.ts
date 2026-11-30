import { useCallback, useEffect, useRef, useState } from 'react';

export const useCopy = (text: string, resetMs = 1800) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), resetMs);
    } catch {
      setCopied(false);
    }
  }, [text, resetMs]);

  return [copied, copy] as const;
};
