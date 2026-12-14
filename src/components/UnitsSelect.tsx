// src/components/UnitsSelect.tsx
import type { ChangeEvent } from 'react';
import { type Unit, UOM_METRIC, UOM_IMPERIAL } from '../types/UOM';

interface UnitsSelectProps {
  value: Unit;
  onChange: (units: Unit) => void;
}

export function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  // Forward selected unit value to parent reducer state
  const handleChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    onChange(event.target.value as Unit);
  };

  return (
    <label>
      Units
      <select value={value} onChange={handleChange}>
        <option value={UOM_METRIC}>Metric (°C, km/h)</option>
        <option value={UOM_IMPERIAL}>Imperial (°F, mph)</option>
      </select>
    </label>
  );
}
