export const DEFAULT_ARRAY = [8, 3, 6, 2, 9, 5, 1];

export const GRAPH = {
  positions: { 1: [50, 9], 2: [23, 34], 3: [78, 34], 4: [9, 70], 5: [37, 70], 6: [66, 70], 7: [90, 70] },
  edges: [[1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7]],
  adj: { 1: [2, 3], 2: [1, 4, 5], 3: [1, 6, 7], 4: [2], 5: [2], 6: [3], 7: [3] }
};

export function ensureArray(values, { minLength = 1, maxLength = 24, min = 0, max = 999 } = {}) {
  if (!Array.isArray(values) || values.length < minLength || values.length > maxLength ||
      values.some(value => !Number.isSafeInteger(value) || value < min || value > max)) {
    throw new Error(`Mảng gồm ${minLength}–${maxLength} số nguyên trong khoảng ${min}–${max}.`);
  }
  return values.slice();
}

export function ensureInteger(value, label = 'Giá trị') {
  if (!Number.isSafeInteger(value)) throw new Error(`${label} phải là số nguyên hợp lệ.`);
  return value;
}

export function arrayFrame(array, note, line = 0, metrics = {}, extra = {}) {
  return {
    type: 'bars',
    array: [...array],
    active: [],
    sorted: [],
    note,
    line,
    comparisons: 0,
    swaps: 0,
    writes: 0,
    ...metrics,
    ...extra
  };
}
