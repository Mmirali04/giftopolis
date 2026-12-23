import { useRolling } from '../hooks/useRolling.js';
import { formatNumber } from '../lib/format.js';

export default function Total({ value, currency }) {
  return <div className="total">{formatNumber(useRolling(value))} <small>{currency}</small></div>;
}
