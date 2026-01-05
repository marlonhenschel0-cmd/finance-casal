
import React, { useState, useEffect } from 'react';
import { parseSmartInput } from '../utils';

interface SmartInputProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  prefix?: string;
  placeholder?: string;
  showPrefix?: boolean;
}

export const SmartInput: React.FC<SmartInputProps> = ({ 
  value, 
  onChange, 
  className = "", 
  prefix = "R$", 
  placeholder = "0,00",
  showPrefix = true
}) => {
  const [displayValue, setDisplayValue] = useState<string>('');

  useEffect(() => {
    setDisplayValue(value === 0 ? '' : value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }));
  }, [value]);

  const handleBlur = () => {
    const calculatedValue = parseSmartInput(displayValue);
    onChange(calculatedValue);
    setDisplayValue(calculatedValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }));
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (value === 0) setDisplayValue('');
    e.target.select();
  };

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      {showPrefix && (
        <span className="absolute left-3 text-emerald-600/60 font-medium text-xs">
          {prefix}
        </span>
      )}
      <input
        type="text"
        value={displayValue}
        onChange={(e) => setDisplayValue(e.target.value)}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={placeholder}
        className={`w-full bg-white/50 border border-emerald-100 rounded-lg text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-center sm:text-left ${showPrefix ? 'pl-9 py-2 text-sm' : 'p-1 text-[11px]'}`}
      />
    </div>
  );
};
