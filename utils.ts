
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatCompact = (value: number): string => {
  const absValue = Math.abs(value);
  if (absValue >= 1000) {
    // Retorna com até 2 casas decimais se necessário para atingir o formato 8.31k
    const formatted = (value / 1000).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return formatted + 'k';
  }
  return value.toString();
};

export const parseSmartInput = (input: string): number => {
  // Remove spaces and replace comma with dot for calculation
  const cleaned = input.replace(/\s+/g, '').replace(',', '.');
  
  // Basic math check (only allow +, -, *, / and digits)
  if (!/^[0-9.+\-*/()]+$/.test(cleaned)) {
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  try {
    // Using Function as a safer alternative to eval for simple math
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${cleaned}`)();
    return typeof result === 'number' ? result : 0;
  } catch {
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }
};
