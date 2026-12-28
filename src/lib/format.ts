export function formatNumber(value: string) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 4 });
}
