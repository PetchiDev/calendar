import * as RadixSelect from '@radix-ui/react-select';
import { ChevronIcon } from './icons';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label: string;
  className?: string;
}

export const Select = ({ value, onChange, options, label, className }: SelectProps) => (
  <RadixSelect.Root value={value} onValueChange={onChange}>
    <RadixSelect.Trigger aria-label={label} className={`btn-chip justify-between ${className ?? ''}`}>
      <span className="truncate">
        <RadixSelect.Value />
      </span>
      <RadixSelect.Icon className="text-gold-light">
        <ChevronIcon dir="down" />
      </RadixSelect.Icon>
    </RadixSelect.Trigger>
    <RadixSelect.Portal>
      <RadixSelect.Content className="select-menu" position="popper" sideOffset={6} style={{ maxHeight: 'min(62vh, 420px)' }}>
        <RadixSelect.Viewport className="min-w-[var(--radix-select-trigger-width)] p-1">
          {options.map((o) => (
            <RadixSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="select-item">
              <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
              <RadixSelect.ItemIndicator className="text-gold-light">●</RadixSelect.ItemIndicator>
            </RadixSelect.Item>
          ))}
        </RadixSelect.Viewport>
      </RadixSelect.Content>
    </RadixSelect.Portal>
  </RadixSelect.Root>
);
