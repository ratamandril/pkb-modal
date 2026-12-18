import * as RadixSwitch from '@radix-ui/react-switch';

export interface SwitchProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function Switch({
  id,
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
}: SwitchProps) {
  return (
    <div className="switch-row">
      <label className="switch-label" htmlFor={id}>
        <span>{label}</span>
        {description && <small>{description}</small>}
      </label>
      <RadixSwitch.Root
        id={id}
        className="switch-root"
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      >
        <RadixSwitch.Thumb className="switch-thumb" />
      </RadixSwitch.Root>
    </div>
  );
}
