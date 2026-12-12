import { getFrames, VISUALIZER_BY_ID } from '../algorithms.js';

export function createSimulation(id, values, target, parameters = {}) {
  const metadata = VISUALIZER_BY_ID.get(id);
  if (!metadata) throw new Error(`Thuật toán không tồn tại: ${id}`);
  const frames = getFrames(id, values, target, parameters);
  if (!Array.isArray(frames) || frames.length === 0) {
    throw new Error(`Không thể tạo trạng thái mô phỏng cho ${metadata.name}.`);
  }
  for (const [index, frame] of frames.entries()) {
    if (!frame || !['bars', 'graph', 'stack'].includes(frame.type) || typeof frame.note !== 'string') {
      throw new Error(`Trạng thái mô phỏng ${index + 1} của ${metadata.name} không hợp lệ.`);
    }
  }
  return { id, metadata, frames, index: 0 };
}

export function clampFrameIndex(index, frameCount) {
  if (!Number.isInteger(index) || frameCount < 1) return 0;
  return Math.min(Math.max(0, index), frameCount - 1);
}

export function frameProgress(index, frameCount) {
  if (frameCount <= 1) return 100;
  return Math.round((clampFrameIndex(index, frameCount) / (frameCount - 1)) * 100);
}
