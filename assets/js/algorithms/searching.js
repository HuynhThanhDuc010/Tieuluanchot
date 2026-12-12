import { arrayFrame, ensureArray, ensureInteger } from './common.js';

export function binaryFrames(values, target) {
  const array = ensureArray(values).sort((a, b) => a - b);
  ensureInteger(target, 'Giá trị cần tìm');
  const frames = [];
  let left = 0;
  let right = array.length - 1;
  let comparisons = 0;
  const add = (note, mid = -1, found = false, line = 0) => frames.push(arrayFrame(array, note, line, { comparisons }, {
    active: mid === -1 ? [] : [mid],
    range: [left, right],
    target,
    found
  }));

  add(`Tìm ${target} trong mảng đã sắp xếp.`, -1, false, 0);
  while (left <= right) {
    const middle = left + Math.floor((right - left) / 2);
    comparisons += 1;
    if (array[middle] === target) {
      add(`Tìm thấy ${target} tại chỉ số ${middle}.`, middle, true, 3);
      return frames;
    }
    add(`a[${middle}] = ${array[middle]} ${array[middle] < target ? '<' : '>'} ${target}; thu hẹp khoảng tìm kiếm.`, middle, false, 3);
    if (array[middle] < target) left = middle + 1;
    else right = middle - 1;
  }
  add(`Không tìm thấy ${target} trong mảng.`, -1, false, 4);
  return frames;
}

export function linearFrames(values, target) {
  const array = ensureArray(values);
  ensureInteger(target, 'Giá trị cần tìm');
  const frames = [];
  let comparisons = 0;
  const add = (note, index = -1, found = false, line = 0) => frames.push(arrayFrame(array, note, line, { comparisons }, {
    active: index < 0 ? [] : [index],
    target,
    found
  }));

  add(`Bắt đầu tìm tuần tự giá trị ${target} từ đầu mảng.`, -1, false, 0);
  for (let index = 0; index < array.length; index += 1) {
    comparisons += 1;
    add(`So sánh a[${index}] = ${array[index]} với ${target}.`, index, false, 1);
    if (array[index] === target) {
      add(`Tìm thấy ${target} tại chỉ số ${index}.`, index, true, 2);
      return frames;
    }
  }
  add(`Không tìm thấy ${target} sau khi duyệt hết mảng.`, -1, false, 3);
  return frames;
}

export function twoPointersFrames(values, target) {
  const original = ensureArray(values);
  const array = original.slice().sort((a, b) => a - b);
  ensureInteger(target, 'Tổng cần tìm');
  const frames = [];
  let left = 0;
  let right = array.length - 1;
  let comparisons = 0;
  const sortedInput = original.every((value, index) => index === 0 || original[index - 1] <= value);
  const add = (note, found = false, pair = null, line = 0) => frames.push(arrayFrame(array, note, line, { comparisons }, {
    active: left < right ? [...new Set([left, right])] : [],
    pointers: { left, right },
    target,
    found,
    pair: pair || undefined
  }));

  add(sortedInput ? `Tìm cặp có tổng bằng ${target} bằng hai con trỏ.` : `Đầu vào chưa tăng dần; dùng bản sao đã sắp xếp để tìm cặp có tổng bằng ${target}.`, false, null, 0);
  while (left < right) {
    const sum = array[left] + array[right];
    comparisons += 1;
    add(`a[${left}] + a[${right}] = ${array[left]} + ${array[right]} = ${sum}.`, false, null, 2);
    if (sum === target) {
      add(`Tìm thấy cặp (${array[left]}, ${array[right]}) có tổng bằng ${target}.`, true, [left, right], 4);
      return frames;
    }
    if (sum < target) {
      left += 1;
      add('Tổng còn nhỏ hơn mục tiêu, dịch con trỏ trái sang phải.', false, null, 5);
    } else {
      right -= 1;
      add('Tổng lớn hơn mục tiêu, dịch con trỏ phải sang trái.', false, null, 6);
    }
  }
  add(`Không tìm thấy cặp nào có tổng bằng ${target}.`, false, null, 2);
  return frames;
}
