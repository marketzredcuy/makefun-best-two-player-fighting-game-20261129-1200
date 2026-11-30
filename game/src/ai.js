// ASHFALL DUEL — the autopilot. One job: play a fighter well enough
// that a staged screenshot scene looks like a real match.
// It only steers screenshot scenes (and the title-screen demo); live
// play is always two humans on one keyboard.
export function autopilot(fighter, foe, rng, frame) {
  const inp = {
    left: false, right: false, jump: false, block: false,
    jab: false, heavy: false, projectile: false, super: false,
  };
  if (fighter.state === 'ko' || fighter.state === 'hit') return inp;
  const dx = foe.x - fighter.x;
  const dist = Math.abs(dx);
  const toward = dx > 0 ? 'right' : 'left';
  const away = dx > 0 ? 'left' : 'right';
  const foeAttacking = foe.state === 'attack' && foe.attackT < (foe.currentMove()?.startup ?? 99);

  // Sometimes hold ground and block an incoming strike.
  if (foeAttacking && dist < 150 && rng() < 0.45) {
    inp.block = true;
    return inp;
  }
  // Super the moment the meter is full and the foe is in reach.
  if (fighter.meter >= 100 && dist < fighter.def.super.range + 20 && rng() < 0.8) {
    inp.super = true;
    return inp;
  }
  // Fireball from mid-range, on cooldown.
  if (dist > 260 && dist < 700 && fighter.projCooldown <= 0 && rng() < 0.5) {
    inp.projectile = true;
    return inp;
  }
  // Close the distance.
  if (dist > fighter.def.heavy.range + 10) {
    inp[toward] = true;
    if (dist > 420 && rng() < 0.06) inp.jump = true;
    return inp;
  }
  // In range: mix jab, heavy and the occasional retreat.
  const roll = rng();
  if (roll < 0.45) inp.jab = true;
  else if (roll < 0.7) inp.heavy = true;
  else if (roll < 0.78) inp[away] = true;
  else if (roll < 0.84) inp.jump = true;
  else inp.block = true;
  return inp;
}
