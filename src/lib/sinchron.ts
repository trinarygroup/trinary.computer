// Sinchron, adapted from the 2008 clock by Alexander Obukhov, Trinary Group (MIT).
export type ClockMode = 'inline' | 'fullscreen' | 'mobile';

export function drawSinchron(ctx: CanvasRenderingContext2D, time: Date, mode: ClockMode) {
  const { width, height } = ctx.canvas;
  const center = height / 2;
  const inline = mode === 'inline';
  const mobile = mode === 'mobile';

  function wave(phase: number, amplitude: number, color: string, thickness: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    for (let x = 0; x < width; x += 2) {
      const angle = 2 * Math.PI * (x / width + phase);
      ctx.lineTo(x, center * (1 - amplitude * Math.cos(angle)));
    }
    ctx.stroke();
  }

  // Each wave includes the fraction of the smaller unit that has elapsed.
  const milliseconds = time.getMilliseconds() / 1000;
  const seconds = (time.getSeconds() + milliseconds) / 60;
  const minutes = (time.getMinutes() + seconds) / 60;
  const hours = (time.getHours() + minutes) / 24;

  ctx.clearRect(0, 0, width, height);
  ctx.globalAlpha = 0.75;
  if (!mobile) {
    ctx.fillStyle = '#d3d7cf';
    ctx.fillRect(0, 0, width / 2, height);
    wave(milliseconds, 0.1, '#555753', 1);
  }
  wave(seconds, inline ? 0.35 : 0.2, '#3465a4', 1.5);
  wave(minutes, inline ? 0.65 : 0.4, '#73d216', 2);
  wave(hours, inline ? 0.97 : 0.7, '#cc0000', 3);
  if (mobile) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, width / 2, height);
  }
}
