import { drawHarborStage, drawVignette } from './stage.js';

const WIDTH = 1280;
const HEIGHT = 800;

function rounded(ctx, x, y, w, h, r, fill, stroke = null, line = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}

function label(ctx, text, x, y, size, color, align = 'left', weight = 700, tracking = 0) {
  ctx.save(); ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  if (tracking) {
    let width = 0; for (const char of text) width += ctx.measureText(char).width + tracking;
    let at = x - (align === 'center' ? width / 2 : align === 'right' ? width : 0);
    for (const char of text) { ctx.fillText(char, at, y); at += ctx.measureText(char).width + tracking; }
  } else ctx.fillText(text, x, y);
  ctx.restore();
}

function drawHealthBar(ctx, x, y, w, hp, color, side) {
  rounded(ctx, x - 5, y - 5, w + 10, 28, 7, 'rgba(7,12,25,.82)', 'rgba(255,255,255,.18)', 1);
  rounded(ctx, x, y, w, 18, 4, '#293044');
  const fillW = w * Math.max(0, hp) / 100;
  if (fillW > 0) {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, color); grad.addColorStop(1, '#ffe4a2');
    if (side === 'left') rounded(ctx, x, y, fillW, 18, 4, grad);
    else rounded(ctx, x + w - fillW, y, fillW, 18, 4, grad);
  }
  for (let i = 1; i < 10; i++) {
    ctx.strokeStyle = 'rgba(10,15,26,.35)'; ctx.lineWidth = 2;
    const tick = x + w * i / 10; ctx.beginPath(); ctx.moveTo(tick, y + 1); ctx.lineTo(tick, y + 17); ctx.stroke();
  }
}

function drawEnergy(ctx, x, y, w, energy, color, side) {
  rounded(ctx, x, y, w, 8, 4, 'rgba(6,12,25,.85)');
  const width = w * Math.max(0, energy) / 100;
  if (width) rounded(ctx, side === 'left' ? x : x + w - width, y, width, 8, 4, color);
  for (let i = 1; i < 4; i++) {
    ctx.strokeStyle = 'rgba(9,15,27,.8)'; ctx.lineWidth = 2;
    const tick = x + w * i / 4; ctx.beginPath(); ctx.moveTo(tick, y); ctx.lineTo(tick, y + 8); ctx.stroke();
  }
}

function drawHud(ctx, match) {
  ctx.fillStyle = 'rgba(9,13,28,.84)'; ctx.fillRect(0, 0, WIDTH, 136);
  ctx.fillStyle = '#ff7154'; ctx.fillRect(0, 132, WIDTH, 4);
  const [left, right] = match.fighters;
  label(ctx, '1P  /  ' + left.name, 72, 31, 18, left.light, 'left', 800, 1.2);
  label(ctx, left.epithet, 74, 52, 11, 'rgba(255,255,255,.57)', 'left', 700, 1.6);
  label(ctx, '2P  /  ' + right.name, 1208, 31, 18, right.light, 'right', 800, 1.2);
  label(ctx, right.epithet, 1206, 52, 11, 'rgba(255,255,255,.57)', 'right', 700, 1.6);
  drawHealthBar(ctx, 72, 72, 480, left.hp, left.color, 'left');
  drawHealthBar(ctx, 728, 72, 480, right.hp, right.color, 'right');
  drawEnergy(ctx, 72, 108, 480, left.energy, left.accent, 'left');
  drawEnergy(ctx, 728, 108, 480, right.energy, right.accent, 'right');
  label(ctx, 'VOLT', 72, 123, 9, 'rgba(255,255,255,.66)', 'left', 700, 1.8);
  label(ctx, 'VOLT', 1208, 123, 9, 'rgba(255,255,255,.66)', 'right', 700, 1.8);
  rounded(ctx, 582, 18, 116, 92, 12, 'rgba(27,34,54,.92)', 'rgba(255,255,255,.14)');
  label(ctx, `R${String(match.round).padStart(2, '0')}`, 640, 39, 15, '#ffe2b5', 'center', 900, 1.2);
  label(ctx, String(Math.ceil(match.clock)).padStart(2, '0'), 640, 75, 34, '#fff9ee', 'center', 900);
  label(ctx, 'NIGHT ROUND', 640, 100, 8, 'rgba(255,255,255,.6)', 'center', 800, 1.5);
}

function drawBoot(ctx, x, y, color) {
  rounded(ctx, x - 24, y - 10, 55, 22, 8, '#101728', color, 2);
  ctx.fillStyle = color; ctx.fillRect(x + 14, y - 11, 17, 5);
}

function drawFighter(ctx, fighter, time) {
  const x = fighter.x;
  const floor = 655;
  const attack = fighter.state === 'attack';
  const guard = fighter.guard || fighter.state === 'block';
  const hurt = fighter.state === 'stun' || fighter.state === 'ko';
  const sway = Math.sin(time * 4 + fighter.side) * 3;
  const lunge = attack ? 29 : guard ? -8 : 0;
  ctx.save(); ctx.translate(x, floor); ctx.scale(fighter.facing, 1);
  ctx.fillStyle = 'rgba(2,7,20,.42)'; ctx.beginPath(); ctx.ellipse(0, 7, fighter.shape === 'ribbon' ? 71 : 63, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, hurt ? -5 : 0);
  if (fighter.shape === 'bruiser') {
    ctx.fillStyle = '#202438';
    polygon(ctx, [[-33,-100],[-8,-91],[2,-38],[-19,-14],[-51,-14],[-58,-31],[-37,-47]]);
    polygon(ctx, [[-8,-95],[24,-103],[44,-50],[27,-14],[-5,-19],[-19,-45]]);
    drawBoot(ctx, -40, -13, '#ff653d'); drawBoot(ctx, 24, -13, '#ff653d');
    polygon(ctx, [[-44,-206],[-14,-220],[31,-204],[47,-129],[31,-70],[-28,-73],[-55,-124]], '#711f2b');
    polygon(ctx, [[-44,-206],[-12,-221],[9,-201],[2,-158],[-25,-123],[-50,-146]], fighter.color);
    polygon(ctx, [[4,-205],[31,-204],[48,-165],[28,-145],[9,-168]], '#ff8f50');
    polygon(ctx, [[-46,-194],[-72,-172],[-76,-119],[-46,-101],[-22,-127],[-33,-168]], '#a73539');
    polygon(ctx, [[-31,-181],[-1,-180],[20,-154],[-12,-143],[-45,-155]], '#ffb44c');
    ctx.fillStyle = '#3d2640'; ctx.beginPath(); ctx.ellipse(0,-236 + sway,38,42,-0.12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#c04b43'; ctx.beginPath(); ctx.arc(4,-241 + sway,35,0,Math.PI*2); ctx.fill();
    polygon(ctx, [[-28,-268],[-1,-291],[31,-270],[37,-246],[-32,-249]], '#ff8b47');
    polygon(ctx, [[10,-280],[34,-267],[47,-241],[32,-239],[19,-258]], '#ffd36e');
    ctx.fillStyle = '#171e35'; rounded(ctx,-22,-251 + sway,49,18,7,'#171e35');
    ctx.fillStyle = '#fff4d4'; ctx.fillRect(4,-245 + sway,13,3);
    const armX = 38 + lunge;
    polygon(ctx, [[20,-195],[47,-188],[armX + 4,-170],[armX + 19,-151],[armX + 8,-132],[armX - 15,-148],[5,-165]], '#bf493b');
    polygon(ctx, [[armX - 13,-154],[armX + 12,-165],[armX + 30,-145],[armX + 27,-124],[armX - 1,-121],[armX - 18,-137]], fighter.light);
    ctx.fillStyle = fighter.accent; rounded(ctx,armX + 2,-148,25,13,5,fighter.accent);
    if (attack && fighter.attack?.kind === 'special') {
      ctx.fillStyle = '#ffe46d'; ctx.beginPath(); ctx.ellipse(armX + 54,-145,47,27,-.12,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff7cb'; ctx.beginPath(); ctx.ellipse(armX + 64,-145,29,15,-.12,0,Math.PI*2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#173044';
    polygon(ctx, [[-29,-101],[-5,-96],[6,-38],[-17,-13],[-43,-14],[-51,-31],[-32,-51]]);
    polygon(ctx, [[-3,-97],[27,-104],[37,-47],[23,-15],[-8,-17],[-19,-48]]);
    drawBoot(ctx, -37, -13, '#4fe0c8'); drawBoot(ctx, 16, -13, '#9b9aff');
    polygon(ctx, [[-39,-205],[-4,-220],[35,-205],[48,-145],[33,-77],[-25,-71],[-51,-127]], '#124765');
    polygon(ctx, [[-40,-202],[-13,-219],[8,-198],[-2,-164],[-32,-121],[-54,-146]], fighter.color);
    polygon(ctx, [[10,-204],[36,-205],[49,-164],[25,-143],[8,-167]], '#389baf');
    polygon(ctx, [[-44,-192],[-71,-152],[-54,-124],[-29,-137],[-24,-169]], '#3faeaf');
    ctx.fillStyle = '#ffd2ab'; ctx.beginPath(); ctx.ellipse(0,-238 + sway,31,39,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#142c47'; ctx.beginPath(); ctx.arc(-3,-248 + sway,34,Math.PI,Math.PI*2); ctx.lineTo(35,-230); ctx.lineTo(-27,-229); ctx.fill();
    polygon(ctx, [[-27,-269],[1,-289],[28,-272],[37,-247],[-24,-244]], '#36a8ad');
    ctx.fillStyle = '#f7ffed'; ctx.fillRect(7,-245 + sway,11,3);
    polygon(ctx, [[19,-195],[44,-185],[52,-159],[44 + lunge,-141],[26 + lunge,-145],[16,-164]], '#2f8fa9');
    polygon(ctx, [[29 + lunge,-152],[53 + lunge,-166],[70 + lunge,-150],[61 + lunge,-129],[36 + lunge,-128],[23 + lunge,-140]], fighter.light);
    ctx.strokeStyle = fighter.accent; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(46 + lunge,-143); ctx.quadraticCurveTo(77 + lunge,-154,86 + lunge,-132); ctx.stroke();
    if (attack && fighter.attack?.kind === 'special') {
      ctx.strokeStyle = '#9af7ff'; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(91 + lunge,-144,44,-1.4,1.25); ctx.stroke();
      ctx.strokeStyle = '#f2ffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(91 + lunge,-144,44,-1.2,1.05); ctx.stroke();
    }
  }
  if (guard) {
    ctx.strokeStyle = 'rgba(230,255,246,.75)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(22,-166,83,-1.1,1.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(86,233,214,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(22,-166,91,-1.1,1.2); ctx.stroke();
  }
  if (fighter.flash > 0) {
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,255,255,${Math.min(.8, fighter.flash * 6)})`;
    ctx.beginPath(); ctx.ellipse(0,-160,53,127,0,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

function drawFightEffects(ctx, match, time) {
  match.particles.forEach((particle) => {
    const radius = particle.kind === 'special' || particle.kind === 'super' ? 118 : 62;
    ctx.save(); ctx.globalAlpha = Math.max(0, particle.life / 0.36);
    ctx.strokeStyle = particle.color; ctx.lineWidth = particle.kind === 'special' ? 13 : 8;
    ctx.beginPath(); ctx.arc(particle.x, particle.y - 148, radius * (1.1 - particle.life), -1.5, 1.7); ctx.stroke();
    ctx.fillStyle = '#fff8db';
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + time * 2;
      const distance = 28 + (1 - particle.life / .36) * 62;
      ctx.beginPath(); ctx.arc(particle.x + Math.cos(angle) * distance, particle.y - 148 + Math.sin(angle) * distance, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  const [a, b] = match.fighters;
  if (a.state === 'attack' && a.attack) {
    const progress = Math.min(1, a.attack.elapsed / a.attack.startup);
    ctx.save(); ctx.globalAlpha = .3 + .65 * progress;
    ctx.strokeStyle = a.attack.tint; ctx.lineWidth = a.attack.kind === 'special' ? 16 : 7;
    ctx.setLineDash([17, 10]); ctx.lineDashOffset = -time * 42;
    ctx.beginPath(); ctx.moveTo(a.x + a.facing * 45, 500); ctx.lineTo(a.x + a.facing * a.attack.range, 500); ctx.stroke(); ctx.restore();
  }
  if (b.state === 'attack' && b.attack) {
    ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = b.attack.tint; ctx.lineWidth = 6; ctx.setLineDash([12,12]);
    ctx.beginPath(); ctx.moveTo(b.x + b.facing * 42, 515); ctx.lineTo(b.x + b.facing * b.attack.range, 515); ctx.stroke(); ctx.restore();
  }
}

function drawRangeMarks(ctx, match) {
  const [left, right] = match.fighters;
  const y = 609;
  ctx.save(); ctx.globalAlpha = .86; ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
  ctx.strokeStyle = left.color; ctx.beginPath(); ctx.moveTo(left.x, y); ctx.lineTo(left.x + left.facing * left.reach, y); ctx.stroke();
  ctx.strokeStyle = right.color; ctx.beginPath(); ctx.moveTo(right.x, y); ctx.lineTo(right.x + right.facing * right.reach, y); ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, 'RANGE', left.x + left.facing * left.reach / 2, y - 14, 9, left.light, 'center', 800, 1.4);
  label(ctx, 'RANGE', right.x + right.facing * right.reach / 2, y - 14, 9, right.light, 'center', 800, 1.4);
  ctx.restore();
}

function drawMoveGuide(ctx) {
  ctx.fillStyle = 'rgba(8,13,27,.94)'; ctx.fillRect(0, 700, WIDTH, 100);
  ctx.fillStyle = '#ff7154'; ctx.fillRect(0, 700, WIDTH, 3);
  label(ctx, 'FIGHT SMART.  OWN THE TIDE.', 50, 730, 13, '#fff1df', 'left', 900, 1.7);
  label(ctx, 'P1  A / D MOVE     F LIGHT  82     G HEAVY  108     H GUARD     R SPECIAL  250', 50, 765, 11, '#ffd29a', 'left', 700, .55);
  label(ctx, 'P2  ← / → MOVE     J LIGHT  96     K HEAVY  124     L GUARD     O SPECIAL  280', 1230, 765, 11, '#b7fff2', 'right', 700, .55);
  label(ctx, 'LOCAL VERSUS  •  TWO PLAYERS  •  BEST OF THREE', 640, 730, 10, 'rgba(255,255,255,.58)', 'center', 700, 1.2);
}

function drawSelectCard(ctx, fighter, x, side, picked) {
  rounded(ctx, x, 185, 354, 116, 16, 'rgba(9,15,30,.79)', picked ? fighter.color : 'rgba(255,255,255,.17)', picked ? 3 : 1);
  ctx.fillStyle = fighter.color; ctx.beginPath(); ctx.arc(x + 47, 240, 27, 0, Math.PI * 2); ctx.fill();
  label(ctx, fighter.portrait, x + 47, 240, 27, '#10182a', 'center', 950);
  label(ctx, fighter.name, x + 91, 224, 21, fighter.light, 'left', 900, .8);
  label(ctx, fighter.epithet, x + 91, 250, 10, 'rgba(255,255,255,.65)', 'left', 800, 1.2);
  label(ctx, side === 0 ? '1P   PRESS 1' : '2P   PRESS 2', x + 91, 276, 10, fighter.color, 'left', 900, 1.4);
}

function drawSelect(ctx, match) {
  ctx.fillStyle = 'rgba(9,14,28,.26)'; ctx.fillRect(0, 136, WIDTH, 560);
  label(ctx, 'BREAKWATER', 640, 189, 15, '#ffe6bf', 'center', 900, 6);
  label(ctx, 'LAST LIGHT', 640, 243, 51, '#fff8ec', 'center', 950, 2.5);
  label(ctx, 'TWO FIGHTERS. ONE HARBOR. NO EASY ROUND.', 640, 282, 13, 'rgba(255,255,255,.76)', 'center', 700, 2.2);
  drawSelectCard(ctx, match.fighters[0], 216, 0, true);
  drawSelectCard(ctx, match.fighters[1], 710, 1, true);
  drawFighter(ctx, match.fighters[0], 1.2);
  drawFighter(ctx, match.fighters[1], 1.7);
  rounded(ctx, 416, 414, 448, 80, 40, 'rgba(7,12,26,.78)', 'rgba(255,230,192,.34)', 1);
  label(ctx, 'SELECT YOUR CORNER', 640, 440, 17, '#fff2de', 'center', 900, 2.5);
  label(ctx, 'CLICK A CARD  •  ENTER TO FIGHT', 640, 469, 11, '#aeece2', 'center', 800, 1.5);
  label(ctx, 'CINDER  /  CLOSE-RANGE POWER', 262, 541, 12, '#ffb486', 'center', 800, 1.4);
  label(ctx, 'NAMI  /  SPEED & REACH', 1017, 541, 12, '#a9f8eb', 'center', 800, 1.4);
  drawMoveGuide(ctx);
}

function drawCallout(ctx, match, time) {
  if (match.calloutTime <= 0 || match.phase === 'select') return;
  ctx.save();
  const special = match.callout.includes('SUNFORGE') || match.callout.includes('SIGNATURE');
  const ko = match.phase === 'ko';
  const y = ko ? 367 : 190;
  const size = ko ? 86 : special ? 42 : 31;
  ctx.shadowBlur = ko ? 42 : 22; ctx.shadowColor = special ? '#ffe46d' : '#07101f';
  label(ctx, match.callout, 640, y, size, ko ? '#fff3d8' : special ? '#fff1a0' : '#fff6e8', 'center', 1000, ko ? 3 : 1.7);
  ctx.restore();
  if (ko) {
    ctx.fillStyle = 'rgba(6,10,22,.53)'; ctx.fillRect(0, 138, WIDTH, 560);
    label(ctx, match.callout, 640, 356, 82, '#fff3d8', 'center', 1000, 3);
    const winner = match.result?.winner ?? 'CHAMPION';
    label(ctx, 'HARBOR CHAMPION', 640, 429, 18, '#ffd373', 'center', 900, 4);
    label(ctx, winner, 640, 472, 25, '#f9ffed', 'center', 900, 1.3);
    label(ctx, 'REMATCH  /  ENTER', 640, 531, 13, 'rgba(255,255,255,.84)', 'center', 800, 2.2);
    label(ctx, 'THE CURRENT TURNS. THE RIVALRY DOESN’T.', 640, 568, 10, '#9fe9df', 'center', 800, 1.7);
  }
}

export function drawGame(ctx, match, time = 0) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawHarborStage(ctx, match.seed, time);
  if (match.shake > 0) ctx.translate(Math.sin(time * 73) * match.shake, Math.cos(time * 91) * match.shake * .42);
  drawFightEffects(ctx, match, time);
  drawFighter(ctx, match.fighters[0], time);
  drawFighter(ctx, match.fighters[1], time + .3);
  if (match.phase !== 'select') drawRangeMarks(ctx, match);
  drawVignette(ctx);
  drawHud(ctx, match);
  if (match.phase === 'select') drawSelect(ctx, match);
  else drawMoveGuide(ctx);
  drawCallout(ctx, match, time);
  if (match.phase === 'fight') {
    const [left, right] = match.fighters;
    if (left.combo > 1) label(ctx, `×${left.combo} COMBO`, left.x + 68, 348, 24, '#fff0a0', 'left', 950, 1.3);
    if (right.combo > 1) label(ctx, `×${right.combo} COMBO`, right.x - 68, 348, 24, '#b1fff1', 'right', 950, 1.3);
  }
}

function polygon(ctx, points) {
  ctx.beginPath(); points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
}
