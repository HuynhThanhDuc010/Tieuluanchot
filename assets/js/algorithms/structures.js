import { GRAPH } from './common.js';

export function stackFrames(operations = [['push', 4], ['push', 9], ['pop'], ['push', 2], ['top']]) {
  const stack = [];
  const frames = [];
  const add = (note, line) => frames.push({ type: 'stack', stack: [...stack], note, line, top: stack.at(-1) ?? null });
  add('Ngăn xếp ban đầu rỗng.', 0);
  for (const [kind, value] of operations) {
    if (kind === 'push') {
      stack.push(value);
      add(`Push ${value}: thêm vào đỉnh.`, 1);
    } else if (kind === 'pop') {
      const previous = stack.pop();
      add(previous === undefined ? 'Pop: stack rỗng.' : `Pop: lấy ${previous} khỏi đỉnh.`, 3);
    } else if (kind === 'top') {
      add(stack.length ? `Top là ${stack.at(-1)}.` : 'Stack rỗng.', 5);
    } else {
      throw new Error('Thao tác stack không hợp lệ.');
    }
  }
  return frames;
}

export function traversalFrames(method = 'bfs', start = 1) {
  if (!['bfs', 'dfs'].includes(method)) throw new Error('Phương pháp duyệt không hợp lệ.');
  if (!GRAPH.adj[start]) throw new Error('Đỉnh bắt đầu không tồn tại.');
  const seen = new Set([start]);
  const order = [];
  const frames = [];
  const add = (current, note, frontier = [], line = 0) => frames.push({
    type: 'graph', method, current, visited: [...seen], order: [...order], frontier: [...frontier], note, line
  });

  if (method === 'bfs') {
    const queue = [start];
    add(null, `Bắt đầu BFS từ đỉnh ${start}.`, queue, 0);
    while (queue.length) {
      const current = queue.shift();
      order.push(current);
      add(current, `Lấy ${current} khỏi queue. Thứ tự: ${order.join(' → ')}`, queue, 2);
      for (const neighbor of GRAPH.adj[current]) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          queue.push(neighbor);
          add(current, `Khám phá ${neighbor}, đánh dấu và thêm vào queue.`, queue, 4);
        }
      }
    }
  } else {
    const visit = current => {
      seen.add(current);
      order.push(current);
      add(current, `Thăm ${current}. Đường đi hiện tại: ${order.join(' → ')}`, [], 1);
      for (const neighbor of GRAPH.adj[current]) if (!seen.has(neighbor)) visit(neighbor);
    };
    add(null, `Bắt đầu DFS từ đỉnh ${start}.`, [], 0);
    visit(start);
  }
  add(null, `Hoàn tất ${method.toUpperCase()}: ${order.join(' → ')}.`, [], 0);
  return frames;
}
