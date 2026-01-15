// Put this in @/helper/mathUtil.ts
export const cleanMath = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};