import { DEFAULT_ARRAY, GRAPH, ensureArray, ensureInteger } from './common.js';
import { bubbleFrames, selectionFrames, insertionFrames, mergeFrames, quickFrames } from './sorting.js';
import { binaryFrames, linearFrames, twoPointersFrames } from './searching.js';
import { slidingWindowFrames, prefixSumFrames } from './array-techniques.js';
import { stackFrames, traversalFrames } from './structures.js';

export { DEFAULT_ARRAY, GRAPH, ensureArray, ensureInteger };
export { bubbleFrames, selectionFrames, insertionFrames, mergeFrames, quickFrames };
export { binaryFrames, linearFrames, twoPointersFrames };
export { slidingWindowFrames, prefixSumFrames };
export { stackFrames, traversalFrames };

export const VISUALIZERS = [
  { id: 'bubble', name: 'Bubble Sort', category: 'Sắp xếp', description: 'So sánh các phần tử kề nhau, đổi chỗ nếu sai thứ tự.', complexity: 'O(n²) thời gian, O(1) bộ nhớ', pseudo: ['for i = 0 .. n-1', '  for j = 0 .. n-i-2', '    if a[j] > a[j+1]', '      swap(a[j], a[j+1])'], lessonId: 'sorting', inputType: 'array' },
  { id: 'selection', name: 'Selection Sort', category: 'Sắp xếp', description: 'Chọn phần tử nhỏ nhất của đoạn chưa sắp xếp và đưa về đầu đoạn.', complexity: 'O(n²) thời gian, O(1) bộ nhớ', pseudo: ['for i = 0 .. n-2', '  minIndex = i', '  for j = i+1 .. n-1', '    if a[j] < a[minIndex]', '      minIndex = j', '  swap(a[i], a[minIndex])'], lessonId: 'sorting', inputType: 'array' },
  { id: 'insertion', name: 'Insertion Sort', category: 'Sắp xếp', description: 'Chèn từng phần tử vào đúng vị trí trong đoạn bên trái đã được sắp xếp.', complexity: 'O(n²) trung bình/xấu nhất; O(n) tốt nhất, O(1) bộ nhớ', pseudo: ['for i = 1 .. n-1', '  key = a[i]', '  j = i-1', '  while j >= 0 and a[j] > key', '    a[j+1] = a[j]; j--', '  a[j+1] = key'], lessonId: 'sorting', inputType: 'array' },
  { id: 'merge', name: 'Merge Sort', category: 'Sắp xếp', description: 'Chia mảng thành các đoạn nhỏ, sắp xếp rồi trộn các đoạn đã có thứ tự.', complexity: 'O(n log n) thời gian, O(n) bộ nhớ', pseudo: ['mergeSort(left, right)', '  if left >= right: return', '  mid = (left + right) / 2', '  mergeSort(left, mid)', '  mergeSort(mid+1, right)', '  merge(left, mid, right)', '    compare heads; write smaller value'], lessonId: 'sorting', inputType: 'array' },
  { id: 'quick', name: 'Quick Sort', category: 'Sắp xếp', description: 'Chọn Pivot, phân hoạch các phần tử và tiếp tục xử lý hai phía.', complexity: 'O(n log n) trung bình, O(n²) xấu nhất; bộ nhớ đệ quy O(log n) trung bình, O(n) xấu nhất', pseudo: ['quickSort(low, high)', '  pivot = a[high]', '  for j = low .. high-1', '    if a[j] <= pivot', '      move a[j] to left partition', '  place pivot in final position', '  quickSort(left); quickSort(right)'], lessonId: 'sorting', inputType: 'array' },
  { id: 'binary', name: 'Binary Search', category: 'Tìm kiếm', description: 'Mỗi bước loại bỏ một nửa khoảng tìm kiếm trong mảng tăng dần.', complexity: 'O(log n) thời gian, O(1) bộ nhớ', pseudo: ['left = 0, right = n-1', 'while left <= right', '  mid = left + (right-left)/2', '  compare a[mid] with target', '  move left or right boundary'], lessonId: 'binary-search', inputType: 'array', targetLabel: 'Giá trị cần tìm' },
  { id: 'linear', name: 'Linear Search', category: 'Tìm kiếm', description: 'Duyệt lần lượt từng phần tử cho đến khi tìm thấy hoặc hết mảng.', complexity: 'O(n) thời gian, O(1) bộ nhớ', pseudo: ['for i = 0 .. n-1', '  if a[i] == target', '    return i', 'return NOT_FOUND'], lessonId: 'arrays', inputType: 'array', targetLabel: 'Giá trị cần tìm' },
  { id: 'two-pointers', name: 'Two Pointers', category: 'Kỹ thuật mảng', description: 'Dùng hai con trỏ ở hai đầu mảng tăng dần để tìm cặp có tổng bằng mục tiêu.', complexity: 'O(n log n) nếu cần sắp xếp; O(n) sau khi đã tăng dần', pseudo: ['sort(a) if needed', 'left = 0; right = n-1', 'while left < right', '  sum = a[left] + a[right]', '  if sum == target: found', '  else if sum < target: left++', '  else: right--'], lessonId: 'two-pointers', inputType: 'array', targetLabel: 'Tổng cần tìm' },
  { id: 'sliding-window', name: 'Sliding Window', category: 'Kỹ thuật mảng', description: 'Duy trì tổng của cửa sổ liên tiếp có độ dài k để tìm đoạn có tổng lớn nhất.', complexity: 'O(n) thời gian, O(1) bộ nhớ phụ', pseudo: ['sum = sum of first k items', 'best = sum', 'for right = k .. n-1', '  sum += a[right] - a[right-k]', '  if sum > best: best = sum', 'return best'], lessonId: 'arrays', inputType: 'array', parameterLabel: 'Kích thước cửa sổ (k)', parameterDefault: '3' },
  { id: 'prefix-sum', name: 'Prefix Sum', category: 'Kỹ thuật mảng', description: 'Xây dựng tổng tiền tố và trả lời truy vấn tổng đoạn [l, r] trong O(1).', complexity: 'O(n) tiền xử lý, O(1) mỗi truy vấn; O(n) bộ nhớ', pseudo: ['prefix[0] = 0', 'for i = 0 .. n-1', '  prefix[i+1] = prefix[i] + a[i]', 'sum(l, r) = prefix[r+1] - prefix[l]'], lessonId: 'prefix-sum', inputType: 'array', parameterLabel: 'Đoạn truy vấn (l,r)', parameterDefault: '1, 4' },
  { id: 'stack', name: 'Stack (LIFO)', category: 'Cấu trúc dữ liệu', description: 'Đẩy, lấy và xem phần tử ở đỉnh ngăn xếp.', complexity: 'push/pop/top O(1)', pseudo: ['create empty stack', 'push(4)', 'push(9)', 'pop()', 'push(2)', 'top()'], lessonId: 'stack', inputType: 'fixed' },
  { id: 'bfs', name: 'BFS', category: 'Đồ thị', description: 'Duyệt đồ thị theo từng lớp bằng Queue.', complexity: 'O(V+E) thời gian, O(V) bộ nhớ', pseudo: ['mark start visited; enqueue(start)', 'while queue not empty:', '  u = dequeue()', '  for each unvisited neighbor v:', '    mark v; enqueue(v)'], lessonId: 'bfs', inputType: 'fixed' },
  { id: 'dfs', name: 'DFS', category: 'Đồ thị', description: 'Đi sâu vào một nhánh trước khi quay lui.', complexity: 'O(V+E) thời gian, O(V) bộ nhớ', pseudo: ['dfs(u):', '  mark u visited', '  for each neighbor v:', '    if v not visited: dfs(v)'], lessonId: 'dfs', inputType: 'fixed' }
];

export const VISUALIZER_BY_ID = new Map(VISUALIZERS.map(item => [item.id, item]));

export function getFrames(id, values = DEFAULT_ARRAY, target = 6, parameters = {}) {
  switch (id) {
    case 'bubble': return bubbleFrames(values);
    case 'selection': return selectionFrames(values);
    case 'insertion': return insertionFrames(values);
    case 'merge': return mergeFrames(values);
    case 'quick': return quickFrames(values);
    case 'binary': return binaryFrames(values, target);
    case 'linear': return linearFrames(values, target);
    case 'two-pointers': return twoPointersFrames(values, target);
    case 'sliding-window': return slidingWindowFrames(values, parameters.windowSize ?? Math.min(3, values.length));
    case 'prefix-sum': {
      const rangeStart = parameters.rangeStart ?? Math.min(1, values.length - 1);
      const rangeEnd = parameters.rangeEnd ?? Math.min(4, values.length - 1);
      return prefixSumFrames(values, rangeStart, rangeEnd);
    }
    case 'stack': return stackFrames();
    case 'bfs':
    case 'dfs': return traversalFrames(id);
    default: throw new Error(`Thuật toán không tồn tại: ${id}`);
  }
}
