const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

export function renderArrayFrame(frame) {
  const max = Math.max(1, ...frame.array.map(value => Math.abs(value)));
  const windowRange = frame.window;
  const range = frame.range;
  const bars = frame.array.map((value, index) => {
    const inWindow = windowRange && index >= windowRange[0] && index <= windowRange[1];
    const outsideRange = range && (index < range[0] || index > range[1]);
    const isActive = frame.active?.includes(index);
    const isSorted = frame.sorted?.includes(index);
    const isPivot = frame.pivot === index;
    const classes = [
      'bar-wrap',
      inWindow ? 'in-window' : '',
      isPivot ? 'pivot-wrap' : ''
    ].filter(Boolean).join(' ');
    const barClasses = [
      'bar',
      isSorted ? 'sorted' : '',
      isActive ? 'current' : '',
      outsideRange ? 'faded' : '',
      inWindow ? 'window' : '',
      isPivot ? 'pivot' : ''
    ].filter(Boolean).join(' ');
    const height = Math.max(5, (Math.abs(value) / max) * 190);
    return `<div class="${classes}"><span class="bar-label">${escapeHTML(value)}</span><div class="${barClasses}" style="height:${height}px" title="Vị trí ${index}, giá trị ${escapeHTML(value)}"></div><span class="fine">${index}</span></div>`;
  }).join('');
  const helper = frame.prefix
    ? `<p class="fine viz-data-caption">Prefix array: prefix[i] = tổng ${'a[0..i-1]'}</p>`
    : frame.window
      ? `<p class="fine viz-data-caption">Cửa sổ [${frame.window[0]}, ${frame.window[1]}] · Tổng hiện tại: ${frame.windowSum ?? '—'}${frame.bestSum !== null && frame.bestSum !== undefined ? ` · Lớn nhất: ${frame.bestSum}` : ''}</p>`
      : '';
  return `<div class="viz-array-wrap">${helper}<div class="bars" role="img" aria-label="Mảng: ${escapeHTML(frame.array.join(', '))}">${bars}</div></div>`;
}

export function renderGraphFrame(frame, graph) {
  const positions = graph.positions;
  const edges = graph.edges.map(([from, to]) => {
    const [x1, y1] = positions[from];
    const [x2, y2] = positions[to];
    return `<line x1="${x1 * 6}" y1="${y1 * 2.7 + 15}" x2="${x2 * 6}" y2="${y2 * 2.7 + 15}" class="graph-edge"/>`;
  }).join('');
  const nodes = Object.entries(positions).map(([id, [x, y]]) => {
    const active = Number(id) === frame.current;
    const seen = frame.visited.includes(Number(id));
    return `<circle cx="${x * 6}" cy="${y * 2.7 + 15}" r="23" class="graph-node ${active ? 'active' : seen ? 'seen' : ''}"/><text x="${x * 6}" y="${y * 2.7 + 15}" class="graph-label ${active ? 'active' : ''}">${id}</text>`;
  }).join('');
  return `<svg class="viz-graph" viewBox="0 0 600 300" role="img" aria-label="Đồ thị bảy đỉnh; đang thăm ${frame.current ?? 'chưa có'}"><g>${edges}</g><g>${nodes}</g></svg><div class="fine viz-data-caption">Đã thăm: ${escapeHTML(frame.order.join(' → ') || 'Chưa có')}${frame.method === 'bfs' ? ` · Queue: [${escapeHTML(frame.frontier.join(', '))}]` : ''}</div>`;
}

export function renderStackFrame(frame) {
  const blocks = frame.stack.length
    ? frame.stack.map((value, index) => `<div class="stack-block ${index === frame.stack.length - 1 ? 'top' : ''}">${escapeHTML(value)}</div>`).join('')
    : '<p class="empty">Stack đang rỗng</p>';
  return `<div class="stack-renderer"><p class="fine">Đỉnh stack ở bên phải →</p><div class="stack-vis">${blocks}</div><p class="fine">Top: ${escapeHTML(frame.top ?? 'EMPTY')}</p></div>`;
}

export function renderFrameHTML(frame, graph) {
  if (frame.type === 'graph') return renderGraphFrame(frame, graph);
  if (frame.type === 'stack') return renderStackFrame(frame);
  return renderArrayFrame(frame);
}
