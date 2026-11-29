import { fighterPair, moveFor } from './characters.js';

export function createMatch(leftId, rightId) {
  return { fighters: fighterPair(leftId, rightId), phase: 'select', round: 1, clock: 99, elapsed: 0, hitstop: 0, shake: 0, callout: 'CHOOSE YOUR FIGHTER', calloutTime: 2, result: null, seed: 73421, particles: [] };
}

export function beginRound(match) {
  match.phase = 'fight';
  match.clock = 99;
  match.elapsed = 0;
  match.result = null;
  match.callout = `ROUND ${match.round}  /  FIGHT!`;
  match.calloutTime = 1.6;
  match.fighters.forEach((fighter) => {
    fighter.hp = 100; fighter.energy = 25; fighter.x = fighter.side === 0 ? 405 : 875;
    fighter.state = 'idle'; fighter.timer = 0; fighter.combo = 0; fighter.comboClock = 0;
  });
}

function launchAttack(attacker, defender, kind, match) {
  if (attacker.state === 'attack' || attacker.state === 'stun' || attacker.state === 'ko') return;
  const move = moveFor(attacker, kind);
  if (move.kind === 'special' && attacker.energy < move.cost) {
    match.callout = 'NEED 50 ENERGY'; match.calloutTime = 0.85;
    return;
  }
  if (move.kind === 'special') attacker.energy -= move.cost;
  attacker.facing = defender.x >= attacker.x ? 1 : -1;
  attacker.attack = { ...move, elapsed: 0, landed: false };
  attacker.state = 'attack';
  attacker.timer = move.startup + move.recovery;
  attacker.guard = false;
}

function resolveHit(attacker, defender, match) {
  const attack = attacker.attack;
  if (!attack || attack.landed) return;
  attack.landed = true;
  const distance = Math.abs(defender.x - attacker.x);
  if (distance > attack.range + 62) {
    match.callout = 'WHIFF!  FIND YOUR RANGE'; match.calloutTime = 0.75;
    return;
  }
  const blocking = defender.guard && defender.facing === -attacker.facing;
  const damage = blocking ? Math.max(1, Math.round(attack.damage * 0.2)) : attack.damage;
  defender.hp = Math.max(0, defender.hp - damage);
  defender.flash = 0.16;
  defender.state = defender.hp === 0 ? 'ko' : blocking ? 'block' : 'stun';
  defender.timer = defender.hp === 0 ? 999 : blocking ? 12 : 20;
  defender.x = Math.max(180, Math.min(1100, defender.x + attacker.facing * (blocking ? 13 : 32)));
  attacker.energy = Math.min(100, attacker.energy + (blocking ? 5 : 12));
  if (!blocking) {
    attacker.combo = attacker.comboClock > 0 ? attacker.combo + 1 : 1;
    attacker.comboClock = 1.05;
  }
  match.hitstop = blocking ? 0.055 : 0.095;
  match.shake = blocking ? 4 : attack.kind === 'special' ? 16 : 10;
  match.callout = blocking ? 'GUARD CRUSHED' : attack.kind === 'special' ? 'SIGNATURE STRIKE!' : attacker.combo > 1 ? `COUNTER  ×${attacker.combo}` : 'CLEAN HIT!';
  match.calloutTime = 0.9;
  match.particles.push({ x: defender.x, y: 470, color: attack.tint, life: 0.36, kind: attack.kind });
  if (defender.hp === 0) {
    match.phase = 'ko';
    match.result = { winner: attacker.name, loser: defender.name };
    match.callout = 'KNOCKOUT!'; match.calloutTime = 99;
  }
}

export function stepMatch(match, input, dt = 1 / 60) {
  if (match.phase !== 'fight') return;
  match.elapsed += dt;
  match.clock = Math.max(0, match.clock - dt);
  match.hitstop = Math.max(0, match.hitstop - dt);
  match.shake = Math.max(0, match.shake - dt * 48);
  match.calloutTime = Math.max(0, match.calloutTime - dt);
  if (match.hitstop > 0) return;
  if (match.clock === 0) {
    const [a, b] = match.fighters;
    const winner = a.hp === b.hp ? 'DRAW' : a.hp > b.hp ? a.name : b.name;
    match.phase = 'ko'; match.result = { winner, loser: winner === a.name ? b.name : a.name };
    match.callout = winner === 'DRAW' ? 'TIME  /  DRAW' : 'TIME UP!';
    match.calloutTime = 99;
    return;
  }
  const [a, b] = match.fighters;
  [a, b].forEach((fighter, index) => {
    const keys = input[index] ?? {};
    const rival = match.fighters[1 - index];
    fighter.facing = rival.x >= fighter.x ? 1 : -1;
    fighter.flash = Math.max(0, fighter.flash - dt);
    fighter.comboClock = Math.max(0, fighter.comboClock - dt);
    if (fighter.comboClock === 0) fighter.combo = 0;
    fighter.guard = !!keys.guard && fighter.state !== 'attack' && fighter.state !== 'stun' && fighter.state !== 'ko';
    if (fighter.timer > 0) {
      fighter.timer--;
      if (fighter.state === 'attack') {
        fighter.attack.elapsed++;
        if (fighter.attack.elapsed === fighter.attack.startup) resolveHit(fighter, rival, match);
      }
      if (fighter.timer <= 0 && ['attack', 'stun', 'block'].includes(fighter.state)) fighter.state = 'idle';
    }
    if (fighter.state === 'stun' || fighter.state === 'ko') return;
    if (fighter.state !== 'attack' && !fighter.guard) {
      if (keys.left) fighter.x -= fighter.speed;
      if (keys.right) fighter.x += fighter.speed;
      fighter.x = Math.max(190, Math.min(1070, fighter.x));
    }
    if (keys.special) launchAttack(fighter, rival, 'special', match);
    else if (keys.heavy) launchAttack(fighter, rival, 'heavy', match);
    else if (keys.light) launchAttack(fighter, rival, 'light', match);
    if (fighter.state === 'attack' && fighter.attack?.kind === 'special' && fighter.attack.elapsed === 1) {
      match.callout = fighter.attack.name; match.calloutTime = 1;
    }
  });
  const left = a.x <= b.x ? a : b;
  const right = left === a ? b : a;
  if (right.x - left.x < 106) {
    const midpoint = (left.x + right.x) / 2;
    left.x = Math.max(190, midpoint - 53);
    right.x = Math.min(1070, midpoint + 53);
  }
  match.particles = match.particles.filter((particle) => (particle.life -= dt) > 0);
}

export function stageMatch(match, scene) {
  if (scene === 'select') {
    match.phase = 'select'; match.callout = 'PICK YOUR CHAMPION'; match.clock = 99;
    match.fighters[0].x = 395; match.fighters[1].x = 885;
  } else if (scene === 'ko') {
    match.phase = 'ko'; match.clock = 0;
    match.fighters[0].hp = 0; match.fighters[1].hp = 18;
    match.result = { winner: match.fighters[1].name, loser: match.fighters[0].name };
    match.callout = 'KNOCKOUT!';
  } else {
    match.phase = 'fight'; match.round = scene === 'duel' ? 2 : 3;
    match.clock = scene === 'duel' ? 71 : 38;
    match.fighters[0].hp = scene === 'duel' ? 82 : 43;
    match.fighters[1].hp = scene === 'duel' ? 64 : 57;
    match.fighters[0].energy = 74; match.fighters[1].energy = 55;
    match.fighters[0].x = 528; match.fighters[1].x = 745;
    match.callout = scene === 'duel' ? 'ROUND 2  /  READ THE RANGE' : scene === 'super' ? 'SUNFORGE  /  SIGNATURE STRIKE!' : 'COUNTER  ×3';
    match.calloutTime = 3;
    match.fighters[0].state = scene === 'combo' || scene === 'super' ? 'attack' : 'idle';
    match.fighters[0].attack = { kind: scene === 'super' ? 'special' : 'heavy', name: scene === 'super' ? 'SUNFORGE' : 'ANVIL DROP', tint: scene === 'super' ? '#fff1a0' : '#ff653d', elapsed: 5, startup: 5, recovery: 25, range: 250 };
    match.fighters[1].state = scene === 'combo' || scene === 'super' ? 'stun' : 'idle';
    match.fighters[1].timer = scene === 'combo' || scene === 'super' ? 16 : 0;
    match.fighters[0].combo = 3;
    match.particles = [{ x: 650, y: 470, color: scene === 'super' ? '#fff1a0' : '#ff653d', life: 0.3, kind: scene }];
  }
}
