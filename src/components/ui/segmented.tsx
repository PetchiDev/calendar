import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { motion } from 'motion/react';

interface SegmentedOption {
  value: string;
  label: string;
}

interface SegmentedProps {
  value: string;
  onChange: (value: string) => void;
  options: SegmentedOption[];
  label: string;
  id: string;
}

export const Segmented = ({ value, onChange, options, label, id }: SegmentedProps) => (
  <ToggleGroup.Root
    type="single"
    value={value}
    onValueChange={(next) => next && onChange(next)}
    aria-label={label}
    className="inline-flex rounded-full border border-gold/35 bg-surface/80 p-[3px]"
  >
    {options.map((o) => (
      <ToggleGroup.Item
        key={o.value}
        value={o.value}
        className={`relative min-h-[32px] rounded-full px-3 text-[0.8125rem] leading-none transition-colors ${value === o.value ? 'text-night' : 'text-ink/80 hover:text-ink'}`}
      >
        {value === o.value ? (
          <motion.span
            layoutId={`seg-${id}`}
            className="absolute inset-0 rounded-full bg-gradient-to-b from-gold-light to-gold"
            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
          />
        ) : null}
        <span className="relative whitespace-nowrap font-medium">{o.label}</span>
      </ToggleGroup.Item>
    ))}
  </ToggleGroup.Root>
);
