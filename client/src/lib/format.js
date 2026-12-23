const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

export const rupees = (value) => `₹${number.format(value)}`;
export const shortRupees = (value) => `₹${compact.format(value)}`;
export const count = (value) => number.format(value);
export const quantity = (value, unit) => `${number.format(value)} ${unit}${unit === 'piece' && value !== 1 ? 's' : ''}`;

export const date = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// Rental days are calendar dates with no time, so they must not shift with the time zone.
export const day = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const dayRange = (start, end) => (start === end ? day(start) : `${day(start)} to ${day(end)}`);
export const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
