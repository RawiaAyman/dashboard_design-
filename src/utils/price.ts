export type PriceStatus = 'lower' | 'higher' | 'equal';

export const comparePrice = (price: number, median: number): PriceStatus =>
  price < median ? 'lower' : price > median ? 'higher' : 'equal';
