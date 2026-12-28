/** Valor em reais, como "R$ 1.250,00" */
export const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
