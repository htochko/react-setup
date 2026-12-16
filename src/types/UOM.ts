// src/types/UOM.ts
export const UOM_METRIC = 'metric';
export const UOM_IMPERIAL = 'imperial';
export type Unit = typeof UOM_METRIC | typeof UOM_IMPERIAL;
