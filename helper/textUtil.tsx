export const toTitleCase = (str: string): string => {
  if (!str) return "";

  return str.toLowerCase().replace(/\b\w/g, (s) => s.toUpperCase());
};

export const formatAmount = (amount: number) => {
  if (Number.isInteger(amount)) {
    return amount.toLocaleString();
  } else {
    return amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};
