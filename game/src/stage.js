function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export function drawHarborStage(ctx, seed = 73421, time = 0) {
  const random = seeded(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, 615);
  sky.addColorStop(0, '#11172c'); sky.addColorStop(0.52, '#29385a'); sky.addColorStop(1, '#ed745c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
  const moon = ctx.createRadialGradient(932, 168, 2, 932, 168, 150);
  moon.addColorStop(0, 'rgba(255,231,176,.25)'); moon.addColorStop(1, 'rgba(255,231,176,0)');
  ctx.fillStyle = moon; ctx.fillRect(740, 0, 390, 360);
  ctx.fillStyle = '#ffe8b9'; ctx.beginPath(); ctx.arc(932, 164, 39, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(920, 153, 10, 0, Math.PI * 2); ctx.fill();
  polygon(ctx, [[0,414],[95,342],[184,382],[267,310],[352,396],[442,332],[535,404],[637,345],[755,414],[864,338],[953,399],[1037,301],[1141,390],[1224,333],[1280,370],[1280,600],[0,600]], '#1b2946');
  const buildings = [[32,350,62,170],[112,326,48,194],[214,354,75,166],[324,296,52,224],[407,364,86,156],[520,326,60,194],[612,366,92,154],[734,313,54,207],[823,358,88,162],[958,323,57,197],[1050,354,77,166],[1163,306,64,214]];
  buildings.forEach(([x, y, w, h], bi) => {
    ctx.fillStyle = bi % 2 ? '#26304c' : '#202a46'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = bi % 3 ? '#58cabc' : '#ffb36e';
    for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
      if (random() > 0.43) ctx.fillRect(x + 10 + col * 16, y + 15 + row * 25, 5, 9);
    }
  });
  polygon(ctx, [[0,496],[146,455],[270,482],[412,438],[542,482],[679,448],[815,480],[956,435],[1104,478],[1280,438],[1280,617],[0,617]], '#33415a');
  ctx.fillStyle = '#f38d6b'; ctx.fillRect(0, 543, 1280, 7);
  ctx.globalAlpha = 0.24;
  for (let i = 0; i < 44; i++) {
    const x = random() * 1280;
    const width = 9 + random() * 34;
    ctx.fillStyle = i % 2 ? '#ffd59a' : '#7cf0dd';
    ctx.fillRect(x, 565 + random() * 68, width, 2 + random() * 3);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#192238'; ctx.fillRect(0, 592, 1280, 208);
  polygon(ctx, [[0,612],[1280,612],[1280,800],[0,800]], '#161e31');
  const floor = ctx.createLinearGradient(0, 612, 0, 800);
  floor.addColorStop(0, '#404155'); floor.addColorStop(0.18, '#2b3145'); floor.addColorStop(1, '#151d31');
  ctx.fillStyle = floor; ctx.fillRect(0, 612, 1280, 188);
  ctx.strokeStyle = 'rgba(255,225,190,.13)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = i * 160 + 28;
    ctx.beginPath(); ctx.moveTo(x, 615); ctx.lineTo(x - 70, 800); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,216,165,.24)'; ctx.beginPath(); ctx.moveTo(0, 654); ctx.lineTo(1280, 654); ctx.stroke();
  ctx.fillStyle = 'rgba(6,12,26,.52)';
  ctx.beginPath(); ctx.ellipse(640, 663, 440, 28, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 240;
    ctx.fillStyle = i % 2 ? 'rgba(69,225,202,.08)' : 'rgba(255,101,61,.08)';
    ctx.fillRect(x - 1, 600, 2, 70 + Math.sin(time * 2 + i) * 2);
  }
  ctx.fillStyle = 'rgba(255,234,201,.65)'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('BREAKWATER 09  •  THE NIGHT SHIFT', 640, 782);
}

export function drawVignette(ctx) {
  const shade = ctx.createRadialGradient(640, 390, 270, 640, 390, 780);
  shade.addColorStop(0, 'rgba(7,11,24,0)'); shade.addColorStop(1, 'rgba(5,8,18,.62)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, 1280, 800);
}
