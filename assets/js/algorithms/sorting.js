import { arrayFrame, ensureArray } from './common.js';

export function bubbleFrames(values) {
  const array = ensureArray(values);
  const frames = [];
  let comparisons = 0;
  let swaps = 0;
  const add = (note, active = [], sorted = [], line = 0) => frames.push(arrayFrame(array, note, line, { comparisons, swaps }, { active, sorted }));

  add('Bắt đầu với mảng chưa được sắp xếp.');
  for (let i = 0; i < array.length; i += 1) {
    let changed = false;
    for (let j = 0; j < array.length - 1 - i; j += 1) {
      comparisons += 1;
      add(`So sánh ${array[j]} và ${array[j + 1]}.`, [j, j + 1], [], 2);
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swaps += 1;
        changed = true;
        add(`Đổi chỗ: ${array[j]} ≤ ${array[j + 1]}.`, [j, j + 1], [], 3);
      }
    }
    add(`Phần tử tại vị trí ${array.length - 1 - i} đã đúng.`, [], Array.from({ length: i + 1 }, (_, k) => array.length - 1 - k), 1);
    if (!changed) break;
  }
  add('Hoàn thành: mảng tăng dần.', [], array.map((_, index) => index), 0);
  return frames;
}

export function selectionFrames(values) {
  const array = ensureArray(values);
  const frames = [];
  let comparisons = 0;
  let swaps = 0;
  const sorted = [];
  const add = (note, active = [], line = 0) => frames.push(arrayFrame(array, note, line, { comparisons, swaps }, { active, sorted: [...sorted] }));

  add('Bắt đầu Selection Sort: tìm phần tử nhỏ nhất của đoạn chưa sắp xếp.');
  for (let i = 0; i < array.length - 1; i += 1) {
    let minIndex = i;
    add(`Bắt đầu lượt ${i + 1}, tạm chọn ${array[minIndex]} làm nhỏ nhất.`, [i], 0);
    for (let j = i + 1; j < array.length; j += 1) {
      comparisons += 1;
      add(`So sánh ${array[j]} với giá trị nhỏ nhất hiện tại ${array[minIndex]}.`, [minIndex, j], 2);
      if (array[j] < array[minIndex]) {
        minIndex = j;
        add(`Cập nhật phần tử nhỏ nhất: ${array[minIndex]} tại vị trí ${minIndex}.`, [i, minIndex], 4);
      }
    }
    if (minIndex !== i) {
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
      swaps += 1;
      add(`Đưa ${array[i]} về vị trí ${i} bằng một lần đổi chỗ.`, [i, minIndex], 5);
    }
    sorted.push(i);
    add(`Vị trí ${i} đã cố định.`, [i], 1);
  }
  if (array.length) sorted.push(array.length - 1);
  add('Hoàn thành: mảng tăng dần.', [], 0);
  return frames;
}

export function insertionFrames(values) {
  const array = ensureArray(values);
  const frames = [];
  let comparisons = 0;
  let writes = 0;
  const add = (note, active = [], line = 0, sortedEnd = -1) => frames.push(arrayFrame(array, note, line, { comparisons, writes }, {
    active,
    sorted: sortedEnd < 0 ? [] : Array.from({ length: sortedEnd + 1 }, (_, index) => index)
  }));

  add('Bắt đầu: xem phần tử đầu tiên là đoạn đã sắp xếp.');
  for (let i = 1; i < array.length; i += 1) {
    const key = array[i];
    let j = i - 1;
    add(`Lấy ${key} làm phần tử cần chèn vào đoạn bên trái.`, [i], 1, i - 1);
    while (j >= 0) {
      comparisons += 1;
      add(`So sánh ${array[j]} với ${key}.`, [j, j + 1], 3, i - 1);
      if (array[j] <= key) break;
      array[j + 1] = array[j];
      writes += 1;
      add(`Dịch ${array[j]} sang phải một vị trí.`, [j, j + 1], 4, i - 1);
      j -= 1;
    }
    array[j + 1] = key;
    writes += 1;
    add(`Chèn ${key} vào vị trí ${j + 1}.`, [j + 1], 5, i);
  }
  add('Hoàn thành: mảng tăng dần.', [], 0, array.length - 1);
  return frames;
}

export function mergeFrames(values) {
  const array = ensureArray(values);
  const frames = [];
  let comparisons = 0;
  let writes = 0;
  const add = (note, active = [], line = 0, range = null) => frames.push(arrayFrame(array, note, line, { comparisons, writes }, {
    active,
    range: range || undefined
  }));

  add('Bắt đầu Merge Sort: chia mảng thành các đoạn nhỏ.');
  function merge(left, middle, right) {
    const leftPart = array.slice(left, middle + 1);
    const rightPart = array.slice(middle + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;
    while (i < leftPart.length && j < rightPart.length) {
      comparisons += 1;
      add(`So sánh ${leftPart[i]} và ${rightPart[j]} để trộn hai đoạn.`, [k], 6, [left, right]);
      if (leftPart[i] <= rightPart[j]) array[k] = leftPart[i++];
      else array[k] = rightPart[j++];
      writes += 1;
      add(`Ghi ${array[k]} vào vị trí ${k}.`, [k], 6, [left, right]);
      k += 1;
    }
    while (i < leftPart.length) {
      array[k] = leftPart[i++];
      writes += 1;
      add(`Ghi phần tử còn lại ${array[k]} vào vị trí ${k}.`, [k], 6, [left, right]);
      k += 1;
    }
    while (j < rightPart.length) {
      array[k] = rightPart[j++];
      writes += 1;
      add(`Ghi phần tử còn lại ${array[k]} vào vị trí ${k}.`, [k], 6, [left, right]);
      k += 1;
    }
    add(`Đã trộn xong đoạn [${left}, ${right}].`, [], 5, [left, right]);
  }
  function divide(left, right) {
    if (left >= right) return;
    const middle = left + Math.floor((right - left) / 2);
    add(`Chia đoạn [${left}, ${right}] tại vị trí ${middle}.`, [left, middle, right], 1, [left, right]);
    divide(left, middle);
    divide(middle + 1, right);
    merge(left, middle, right);
  }
  divide(0, array.length - 1);
  frames.push(arrayFrame(array, 'Hoàn thành: mảng đã được trộn theo thứ tự tăng dần.', 0, { comparisons, writes }, { active: [], sorted: array.map((_, index) => index) }));
  return frames;
}

export function quickFrames(values) {
  const array = ensureArray(values);
  const frames = [];
  let comparisons = 0;
  let swaps = 0;
  const add = (note, active = [], line = 0, pivot = null, range = null) => frames.push(arrayFrame(array, note, line, { comparisons, swaps }, {
    active,
    pivot: pivot === null ? undefined : pivot,
    range: range || undefined
  }));

  add('Bắt đầu Quick Sort: chọn phần tử chốt (Pivot) để phân hoạch.');
  function partition(low, high) {
    const pivotValue = array[high];
    let boundary = low - 1;
    add(`Chọn ${pivotValue} tại vị trí ${high} làm Pivot.`, [high], 1, high, [low, high]);
    for (let current = low; current < high; current += 1) {
      comparisons += 1;
      add(`So sánh ${array[current]} với Pivot ${pivotValue}.`, [current, high], 3, high, [low, high]);
      if (array[current] <= pivotValue) {
        boundary += 1;
        if (boundary !== current) {
          [array[boundary], array[current]] = [array[current], array[boundary]];
          swaps += 1;
          add(`Đưa ${array[boundary]} về vùng không lớn hơn Pivot.`, [boundary, current], 4, high, [low, high]);
        }
      }
    }
    const pivotIndex = boundary + 1;
    if (pivotIndex !== high) {
      [array[pivotIndex], array[high]] = [array[high], array[pivotIndex]];
      swaps += 1;
    }
    add(`Đặt Pivot ${pivotValue} vào vị trí cuối cùng ${pivotIndex}.`, [pivotIndex], 5, pivotIndex, [low, high]);
    return pivotIndex;
  }
  function sort(low, high) {
    if (low >= high) return;
    const pivotIndex = partition(low, high);
    sort(low, pivotIndex - 1);
    sort(pivotIndex + 1, high);
  }
  sort(0, array.length - 1);
  frames.push(arrayFrame(array, 'Hoàn thành: mảng tăng dần.', 0, { comparisons, swaps }, {
    active: [], sorted: array.map((_, index) => index)
  }));
  return frames;
}
