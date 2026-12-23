// Relative wind speeds, where 1 is the original strong wind. A mode sets a
// range for sustained wind and, optionally, a higher range for short gusts.
export const windModes = {
  calm:     { weight: 15, low: 0,    high: 0.08 },
  breeze:   { weight: 35, low: 0.05, high: 0.30 },
  moderate: { weight: 25, low: 0.15, high: 0.55 },
  gusty:    { weight: 15, low: 0.10, high: 0.32, peak: [0.55, 0.90] },
  strong:   { weight: 10, low: 0.50, high: 0.75, peak: [1.00, 1.30] }
};

export function pickWind() {
  let ticket = Math.random() * 100;
  for (const name of Object.keys(windModes)) {
    ticket -= windModes[name].weight;
    if (ticket < 0) return name;
  }
}

function between(low, high) {
  return low + (high - low) * Math.random();
}

function smooth(x) {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
}

// One continuous, signed wind for all the moving layers. Only advance its
// clock while the painting is visible, including across changes of scenery.
export function createWind(transitionSeconds) {
  let time = 0;
  let direction = Math.random() < 0.5 ? -1 : 1;
  let turnAt = between(9, 16);
  let turnDuration = between(4, 7);
  let speedFrom = Math.random();
  let speedTo = Math.random();
  let driftStart = 0;
  let driftDuration = between(2, 5);
  let burstStart = 0;
  let burstDuration = 0;
  let peak = 0;
  let profile;
  let previousSpeed = 0;
  let speed = 0;
  let changedAt;

  return function sample(mode, dt) {
    time += dt;
    if (profile !== windModes[mode]) {
      changedAt = profile ? time : time - transitionSeconds;
      previousSpeed = speed;
      profile = windModes[mode];
      burstStart = time + between(1.5, 4);
      burstDuration = 0;
    }

    if (time >= driftStart + driftDuration) {
      driftStart = time;
      driftDuration = between(2, 5);
      speedFrom = speedTo;
      speedTo = Math.random();
    }
    const drift = smooth((time - driftStart) / driftDuration);
    const fraction = speedFrom + (speedTo - speedFrom) * drift;
    let target = profile.low + (profile.high - profile.low) * fraction;

    if (profile.peak && time >= burstStart) {
      if (!burstDuration) {
        peak = between(profile.peak[0], profile.peak[1]);
        burstDuration = mode === 'gusty' ? between(2.5, 4.5) : between(4, 6);
      }
      const age = (time - burstStart) / burstDuration;
      // Quicker onset, brief crest, longer taper.
      target += (peak - target) * smooth(age / 0.29) * smooth((1 - age) / 0.47);
      if (age >= 1) {
        burstStart = time + (mode === 'gusty' ? between(3, 8) : between(6, 14));
        burstDuration = 0;
      }
    }
    speed = previousSpeed + (target - previousSpeed) * smooth((time - changedAt) / transitionSeconds);

    // Change bearing through a lull, never by flipping a moving particle.
    if (time >= turnAt + turnDuration) {
      direction *= -1;
      turnAt = time + between(13, 33);
      turnDuration = between(4, 7);
    }
    return speed * direction * (1 - 2 * smooth((time - turnAt) / turnDuration));
  };
}
