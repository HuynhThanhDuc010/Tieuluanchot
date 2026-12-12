import { arrayFrame, ensureArray, ensureInteger } from './common.js';

export function slidingWindowFrames(values, windowSize) {
  const array = ensureArray(values);
  ensureInteger(windowSize, 'Kích thước cửa sổ');
  if (windowSize < 1 || windowSize > array.length) throw new Error(`Kích thước cửa sổ phải từ 1 đến ${array.length}.`);

  const frames = [];
  let comparisons = 0;
  let sum = 0;
  let bestSum = Number.NEGATIVE_INFINITY;
  let bestWindow = [0, windowSize - 1];
  const add = (note, start, end, line = 0) => frames.push(arrayFrame(array, note, line, { comparisons }, {
    active: [start, end].filter((index, position, list) => index >= 0 && index < array.length && (position === 0 || index !== list[0])),
    window: [start, end],
    windowSize,
    windowSum: sum,
    bestSum: Number.isFinite(bestSum) ? bestSum : null,
    bestWindow: Number.isFinite(bestSum) ? [...bestWindow] : null
  }));

  add(`Khởi tạo cửa sổ đầu tiên có ${windowSize} phần tử.`, 0, windowSize - 1, 0);
  for (let index = 0; index < windowSize; index += 1) {
    sum += array[index];
    add(`Cộng a[${index}] = ${array[index]} vào tổng cửa sổ.`, 0, index, 0);
  }
  bestSum = sum;
  bestWindow = [0, windowSize - 1];
  add(`Tổng cửa sổ đầu tiên là ${sum}; tạm thời là lớn nhất.`, 0, windowSize - 1, 1);

  for (let right = windowSize; right < array.length; right += 1) {
    const left = right - windowSize;
    const removed = array[left];
    const added = array[right];
    sum += added - removed;
    comparisons += 1;
    add(`Trượt cửa sổ: bỏ ${removed}, thêm ${added}; tổng mới là ${sum}.`, left + 1, right, 3);
    if (sum > bestSum) {
      bestSum = sum;
      bestWindow = [left + 1, right];
      add(`Cập nhật tổng lớn nhất thành ${bestSum}.`, left + 1, right, 4);
    }
  }
  frames.push(arrayFrame(array, `Tổng lớn nhất là ${bestSum}, tại đoạn [${bestWindow[0]}, ${bestWindow[1]}].`, 5, { comparisons }, {
    active: [], window: [...bestWindow], windowSize, windowSum: sum, bestSum, bestWindow: [...bestWindow]
  }));
  return frames;
}

export function prefixSumFrames(values, rangeStart, rangeEnd) {
  const source = ensureArray(values);
  ensureInteger(rangeStart, 'Vị trí bắt đầu');
  ensureInteger(rangeEnd, 'Vị trí kết thúc');
  if (rangeStart < 0 || rangeEnd < rangeStart || rangeEnd >= source.length) {
    throw new Error(`Đoạn truy vấn phải thỏa 0 ≤ l ≤ r < ${source.length}.`);
  }

  const prefix = [0];
  const frames = [];
  let writes = 1;
  const add = (note, active = [], line = 0, result = null) => frames.push(arrayFrame(prefix, note, line, { writes }, {
    active,
    prefix: true,
    sourceArray: [...source],
    query: [rangeStart, rangeEnd],
    result
  }));

  add('Khởi tạo prefix[0] = 0. Mỗi vị trí tiếp theo lưu tổng từ đầu mảng.', [0], 0);
  for (let index = 0; index < source.length; index += 1) {
    prefix.push(prefix[index] + source[index]);
    writes += 1;
    add(`prefix[${index + 1}] = prefix[${index}] + a[${index}] = ${prefix[index + 1]}.`, [index, index + 1], 2);
  }
  const result = prefix[rangeEnd + 1] - prefix[rangeStart];
  add(`Tổng đoạn [${rangeStart}, ${rangeEnd}] = prefix[${rangeEnd + 1}] − prefix[${rangeStart}] = ${result}.`, [rangeStart, rangeEnd + 1], 3, result);
  return frames;
}
