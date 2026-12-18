import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';

export interface CheckboxProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function Checkbox({
  id,
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
}: CheckboxProps) {
  return (
    <div className="checkbox-row">
      <RadixCheckbox.Root
        id={id}
        className="checkbox-root"
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        disabled={disabled}
      >
        <RadixCheckbox.Indicator><Check aria-hidden="true" /></RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label htmlFor={id}>
        <span>{label}</span>
        {description && <small>{description}</small>}
      </label>
    </div>
  );
}
