import assert from 'node:assert/strict';
import test from 'node:test';
import { drawSinchron } from '../src/lib/sinchron.ts';

function frame(mode, time) {
  const waves = [];
  const ctx = {
    canvas: { width: 400, height: 200 },
    clearRect() {},
    fillRect(...rect) {
      assert.deepEqual(rect, [0, 0, 200, 200]);
      this.shade = { color: this.fillStyle, after: waves.length };
    },
    beginPath() {},
    lineTo(x, y) {
      if (x === 200) this.center = y;
    },
    stroke() {
      waves.push({ color: this.strokeStyle, y: this.center });
    },
  };
  drawSinchron(ctx, time, mode);
  return { waves, shade: ctx.shade };
}

test('inline clock shows four troughs at midnight and the hour peak at noon', () => {
  const { waves, shade } = frame('inline', new Date(2025, 0, 1));
  assert.deepEqual(shade, { color: '#d3d7cf', after: 0 });
  assert.deepEqual(waves.map(w => w.color), ['#555753', '#3465a4', '#73d216', '#cc0000']);
  assert.deepEqual(waves.map(w => Math.round(w.y)), [110, 135, 165, 197]);
  assert.equal(Math.round(frame('inline', new Date(2025, 0, 1, 12)).waves[3].y), 3);
});

test('fullscreen waves include fractional time; mobile shades after drawing and omits milliseconds', () => {
  const time = new Date(2025, 0, 1, 6, 15, 15, 500);
  const { waves } = frame('fullscreen', time);
  assert.deepEqual(waves.map(w => Math.round(w.y * 100) / 100), [90, 98.95, 98.92, 95.34]);
  const mobile = frame('mobile', time);
  assert.deepEqual(mobile.waves, waves.slice(1));
  assert.deepEqual(mobile.shade, { color: 'rgba(0, 0, 0, 0.7)', after: 3 });
});
