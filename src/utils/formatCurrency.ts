export const formatCurrency = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '0 đ';
  
  // Round to integer (no decimal)
  const integerPart = Math.round(num);
  
  // Format with dots for thousands, no decimal comma
  // vi-VN usually uses dots for thousands, but user requested commas.
  return integerPart.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + ' đ';
};
