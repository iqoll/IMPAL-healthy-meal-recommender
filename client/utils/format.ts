// Format angka dengan pemisah ribuan titik: 1850 -> "1.850"
export const formatNumber = (value: number) =>
  Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
