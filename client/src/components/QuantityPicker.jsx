import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function QuantityPicker({ value, min, max, unit, onChange }) {
  const [text, setText] = useState(String(value)); // lets people clear the box while typing
  useEffect(() => setText(String(value)), [value]);
  const set = (next) => {
    const valid = Math.min(max, Math.max(min, Math.round(next) || min));
    setText(String(valid));
    onChange(valid);
  };

  return (
    <div className="quantity">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= min} aria-label="Less"><Minus size={18} /></button>
      <input
        inputMode="numeric"
        aria-label={`Quantity in ${unit}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => set(Number(text))}
        onKeyDown={(e) => e.key === 'Enter' && set(Number(text))}
      />
      <span>{unit}</span>
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} aria-label="More"><Plus size={18} /></button>
    </div>
  );
}
