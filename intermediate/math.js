// Independent numerical kernels shared by the teaching labs and their tests.
export const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
export const length = v => Math.hypot(...v);
export const normalize = v => {
  const size = length(v);
  if (!size) throw new RangeError('A zero vector has no direction.');
  return v.map(x => x / size);
};

export function normalExperiment(sx, sy) {
  if (sx === 0 || sy === 0) throw new RangeError('The transform must be invertible.');
  const tangent = normalize([sx, sy]);
  const correct = normalize([-1 / sx, 1 / sy]);
  const naive = normalize([-sx, sy]);
  return { tangent, correct, naive, correctDot: dot(tangent, correct), naiveDot: dot(tangent, naive) };
}

export function barycentric(point, a, b, c) {
  const edge = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const area = edge(a, b, c);
  if (Math.abs(area) < 1e-12) return null;
  const x = edge(b, c, point) / area;
  const y = edge(c, a, point) / area;
  return [x, y, 1 - x - y];
}

export function perspectiveAttribute(weights, values, clipW) {
  if (clipW.some(w => w === 0)) throw new RangeError('Clip w must be nonzero.');
  const corrected = weights.map((weight, i) => weight / clipW[i]);
  const denominator = corrected.reduce((sum, value) => sum + value, 0);
  if (Math.abs(denominator) < 1e-12) throw new RangeError('Invalid projective interpolation.');
  return dot(corrected, values) / denominator;
}

export function aliasFrequency(frequency, sampleRate) {
  return Math.abs(frequency - Math.round(frequency / sampleRate) * sampleRate);
}

export function raySphere(origin, direction, center, radius, tMin = 1e-6, tMax = Infinity) {
  const relative = origin.map((x, i) => x - center[i]);
  const a = dot(direction, direction);
  if (a === 0 || radius <= 0) return null;
  const halfB = dot(direction, relative);
  const c = dot(relative, relative) - radius * radius;
  const discriminant = halfB * halfB - a * c;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  // Stable quadratic roots avoid cancellation when halfB and sqrt(D) nearly match.
  const q = -halfB - (halfB >= 0 ? root : -root);
  const roots = q === 0 ? [-halfB / a] : [q / a, c / q].sort((x, y) => x - y);
  return roots.find(t => t >= tMin && t <= tMax) ?? null;
}

export function lambertRadiance(albedo, irradiance) {
  return albedo * irradiance / Math.PI;
}

export function randomSequence(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state + 0.5) / 4294967296;
  };
}

// Integral of x² on [0,1]. Importance density p(x)=2x, x=sqrt(u).
export function integrateSquare(samples, seed = 7, importance = false) {
  const random = randomSequence(seed);
  let mean = 0, m2 = 0;
  const history = [];
  for (let i = 1; i <= samples; i++) {
    const u = random();
    const value = importance ? Math.sqrt(u) / 2 : u * u;
    const delta = value - mean;
    mean += delta / i;
    m2 += delta * (value - mean);
    history.push(mean);
  }
  return { mean, standardError: samples > 1 ? Math.sqrt(m2 / (samples - 1) / samples) : null, history };
}

export function bezier(points, t) {
  let work = points.map(p => [...p]);
  while (work.length > 1) work = work.slice(0, -1).map((p, i) => p.map((x, axis) => (1 - t) * x + t * work[i + 1][axis]));
  return work[0];
}

export function oscillator(step, method, duration = 8, omega = 2) {
  if (!(step > 0)) throw new RangeError('Time step must be positive.');
  let x = 1, v = 0;
  const points = [{ time: 0, x, energy: omega * omega / 2 }];
  const count = Math.ceil(duration / step);
  for (let i = 1; i <= count; i++) {
    const h = Math.min(step, duration - (i - 1) * step);
    if (method === 'explicit') {
      const oldX = x;
      x += h * v;
      v -= h * omega * omega * oldX;
    } else if (method === 'symplectic') {
      v -= h * omega * omega * x;
      x += h * v;
    } else if (method === 'implicit') {
      v = (v - h * omega * omega * x) / (1 + h * h * omega * omega);
      x += h * v;
    } else throw new RangeError('Unknown integration method.');
    points.push({ time: Math.min(i * step, duration), x, energy: (v * v + omega * omega * x * x) / 2 });
  }
  return points;
}
