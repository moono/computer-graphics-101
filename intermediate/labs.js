import { b } from './content.js';
import { normalExperiment, perspectiveAttribute, aliasFrequency, raySphere, lambertRadiance, integrateSquare, bezier, oscillator } from './math.js';

const colors = { ink: '#dceee1', grid: '#294b42', green: '#aade95', blue: '#91c8f1', gold: '#ffcc7d' };
const range = (key, label, min, max, step, value) => ({ key, label, min, max, step, value });
const controls = {
  transforms: [range('sx', b('x축 스케일', 'X scale'), 0.2, 3, 0.1, 2)],
  projection: [range('weight', b('위 정점 가중치 λ₂', 'Top vertex weight λ₂'), 0.05, 0.85, 0.05, 0.4), range('w', b('위 정점 clip w', 'Top vertex clip w'), 0.5, 5, 0.1, 3)],
  sampling: [range('frequency', b('주파수 f', 'Frequency f'), 1, 30, 1, 13), range('rate', b('표본률 fₛ', 'Sample rate fₛ'), 8, 48, 1, 16)],
  rays: [range('offset', b('광선의 x 위치', 'Ray origin x'), -1.5, 1.5, 0.05, 0.4), range('speed', b('방향 벡터의 크기', 'Direction magnitude'), 0.5, 3, 0.1, 1)],
  radiometry: [range('albedo', b('반사율 ρ', 'Reflectance ρ'), 0, 1, 0.05, 0.6), range('angle', b('입사각 θ (도)', 'Incidence angle θ (degrees)'), 0, 90, 1, 30)],
  'monte-carlo': [range('power', b('표본 수 N=2ᵏ의 k', 'Exponent k in sample count N=2ᵏ'), 2, 10, 1, 6), range('seed', b('난수 seed', 'Random seed'), 1, 100, 1, 7)],
  curves: [range('height', b('안쪽 제어점 높이', 'Inner control height'), 0, 3, 0.1, 2), range('t', b('매개변수 t', 'Parameter t'), 0, 1, 0.01, 0.5)],
  dynamics: [range('h', b('시간 간격 h (초)', 'Time step h (seconds)'), 0.02, 0.5, 0.02, 0.1), { key: 'method', label: b('적분 방법', 'Integration method'), value: 'explicit', options: [['explicit', 'Explicit Euler'], ['symplectic', 'Symplectic Euler'], ['implicit', 'Implicit Euler']] }]
};

export function mountLab(container, id, language, saved, onChange) {
  const t = value => typeof value === 'string' ? value : value[language];
  const number = value => Number(value).toFixed(4).replace(/\.?0+$/, '') || '0';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t(b('수치 실험 그래프. 계산 결과와 범례가 바로 아래에 있습니다.', 'Numerical experiment graph. Results and legend follow below.')));
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = 720 * ratio; canvas.height = 340 * ratio;
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.scale(ratio, ratio);
  const form = document.createElement('div'); form.className = 'lab-controls';
  const readout = document.createElement('p'); readout.className = 'lab-readout'; readout.setAttribute('aria-live', 'polite');
  const values = {};
  const inputs = [];
  const descriptors = controls[id];
  function line(points, color, width = 2) {
    if (!ctx || !points.length) return;
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function text(value, x, y, color = colors.ink) {
    if (!ctx) return;
    ctx.fillStyle = color; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(value, x, y);
  }
  function point(x, y, color = colors.green, radius = 5) {
    if (!ctx) return;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, 2 * Math.PI); ctx.fill();
  }
  function arrow(from, to, color, caption) {
    line([from, to], color, 3);
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    line([[to[0] - 10 * Math.cos(angle - 0.4), to[1] - 10 * Math.sin(angle - 0.4)], to, [to[0] - 10 * Math.cos(angle + 0.4), to[1] - 10 * Math.sin(angle + 0.4)]], color);
    text(caption, to[0] + 8, to[1] - 8, color);
  }
  function draw() {
    if (ctx) {
      ctx.fillStyle = '#142e27'; ctx.fillRect(0, 0, 720, 340);
      for (let x = 40; x < 700; x += 40) line([[x, 35], [x, 295]], colors.grid, 0.5);
      for (let y = 55; y < 310; y += 40) line([[40, y], [680, y]], colors.grid, 0.5);
    }
    let result = '';
    if (id === 'transforms') {
      const r = normalExperiment(values.sx, 1), origin = [300, 185];
      const end = v => [origin[0] + v[0] * 125, origin[1] - v[1] * 125];
      arrow(origin, end(r.tangent), colors.green, t(b('접선', 'Tangent')));
      arrow(origin, end(r.correct), colors.blue, 'A⁻ᵀn');
      arrow(origin, end(r.naive), colors.gold, 'An');
      result = t(b('파랑: 역전치 법선 · 노랑: 단순 변환 법선. ', 'Blue: inverse-transpose normal · gold: naive normal. ')) + `ncorrect·u = ${number(r.correctDot)}; nnaive·u = ${number(r.naiveDot)}`;
    } else if (id === 'projection') {
      const weights = [(1 - values.weight) * 0.35, (1 - values.weight) * 0.65, values.weight];
      const vertices = [[130, 265], [570, 265], [350, 55]];
      line([...vertices, vertices[0]], colors.green);
      vertices.forEach((v, i) => { point(...v); text(`u=${[0, 1, 0][i]}, w=${i === 2 ? values.w : 1}`, v[0] - 30, v[1] + 24); });
      const p = [0, 1].map(axis => vertices.reduce((sum, v, i) => sum + weights[i] * v[axis], 0));
      point(...p, colors.gold, 7);
      vertices.forEach(v => line([v, p], colors.gold, 1));
      const corrected = perspectiveAttribute(weights, [0, 1, 0], [1, 1, values.w]);
      result = `λ = (${weights.map(number).join(', ')}). ` + t(b('단순 보간 u', 'Affine u')) + ` = ${number(weights[1])}; ` + t(b('원근 보정 u', 'Perspective-correct u')) + ` = ${number(corrected)}`;
    } else if (id === 'sampling') {
      const f = values.frequency, fs = values.rate, alias = aliasFrequency(f, fs);
      const wave = frequency => Array.from({ length: 641 }, (_, i) => [40 + i, 165 - 90 * Math.cos(2 * Math.PI * frequency * i / 640)]);
      line(wave(f), colors.blue, 1.5); line(wave(alias), colors.gold, 2.5);
      for (let i = 0; i <= fs; i++) point(40 + 640 * i / fs, 165 - 90 * Math.cos(2 * Math.PI * f * i / fs), colors.green, 4);
      result = t(b('파랑: 원래 cos · 노랑: 접힌 cos · 초록: 동일한 표본. ', 'Blue: original cosine · gold: folded cosine · green: matching samples. ')) + `f=${f}, fₛ/2=${fs / 2}, falias=${alias}`;
    } else if (id === 'rays') {
      const x = values.offset, speed = values.speed;
      const hit = raySphere([x, 3], [0, -speed], [0, 0], 1);
      const map = ([px, py]) => [360 + 65 * px, 225 - 65 * py];
      line(Array.from({ length: 101 }, (_, i) => map([Math.cos(i * 2 * Math.PI / 100), Math.sin(i * 2 * Math.PI / 100)])), colors.green);
      arrow(map([x, 3]), map([x, -1.3]), colors.blue, 'd'); point(...map([x, 3]), colors.gold);
      if (hit !== null) point(...map([x, 3 - hit * speed]), colors.gold, 7);
      result = hit === null ? t(b('교차 없음: 판별식이 음수입니다.', 'Miss: the discriminant is negative.')) : `t=${number(hit)}; ` + t(b('실제 이동 거리', 'Traveled distance')) + `=${number(speed * hit)}; ` + t(b('교차 위치', 'Hit point')) + `=(${number(x)}, ${number(3 - hit * speed)})`;
    } else if (id === 'radiometry') {
      const rho = values.albedo, angle = values.angle * Math.PI / 180;
      const E = Math.PI * Math.cos(angle), L = lambertRadiance(rho, E);
      line([[100, 265], [620, 265]], colors.ink);
      const f = rho / Math.PI;
      line([[100, 265 - f * 550], [620, 265 - f * 550]], colors.green, 3);
      text('θo: −90°', 90, 290); text('0°', 350, 290); text('+90°', 590, 290);
      text(`fr = ρ/π = ${number(f)} sr⁻¹`, 110, 65, colors.green);
      result = t(b('초록: 출사 방향에 무관한 BRDF. ', 'Green: BRDF independent of outgoing direction. ')) + `E=${number(E)} W/m²; Lo=${number(L)} W/(m²·sr); ρ=${rho}`;
    } else if (id === 'monte-carlo') {
      const count = 2 ** values.power, uniform = integrateSquare(count, values.seed), importance = integrateSquare(count, values.seed, true);
      const map = history => history.map((value, i) => [40 + 640 * i / (count - 1), 290 - 240 * value]);
      line([[40, 210], [680, 210]], colors.ink, 1);
      line(map(uniform.history), colors.gold); line(map(importance.history), colors.blue);
      text('I = 1/3', 590, 200); text(`N = ${count}`, 50, 40);
      result = t(b('노랑: 균일 / 파랑: 중요도. ', 'Gold: uniform / blue: importance. ')) + `N=${count}; ` + t(b('균일 추정값', 'Uniform estimate')) + `=${number(uniform.mean)} (SE ${number(uniform.standardError)}); ` + t(b('중요도 추정값', 'Importance estimate')) + `=${number(importance.mean)} (SE ${number(importance.standardError)})`;
    } else if (id === 'curves') {
      const p = [[0, 0], [0, values.height], [2, values.height], [2, 0]];
      const map = ([x, y]) => [180 + 180 * x, 285 - 75 * y];
      line(p.map(map), colors.gold, 1);
      p.forEach((v, i) => { point(...map(v), colors.gold); text(`P${i}`, map(v)[0] - 24, map(v)[1] - 10); });
      line(Array.from({ length: 101 }, (_, i) => map(bezier(p, i / 100))), colors.green, 3);
      const position = bezier(p, values.t); point(...map(position), colors.blue, 7);
      result = t(b('노랑: 제어 다각형 · 초록: 곡선 · 파랑: 현재 점. ', 'Gold: control polygon · green: curve · blue: evaluated point. ')) + `B(${values.t})=(${position.map(number).join(', ')})`;
    } else if (id === 'dynamics') {
      const samples = oscillator(values.h, values.method);
      const ymax = Math.max(1.25, ...samples.map(p => p.energy / 2));
      const y = energy => 285 - 240 * energy / ymax;
      line([[40, y(1)], [680, y(1)]], colors.ink, 1);
      line(samples.map(p => [40 + 640 * p.time / 8, y(p.energy / 2)]), colors.green, 2.5);
      text('E / E₀', 45, 35); text(`max ${number(ymax)}`, 510, 35); text('0 s', 40, 313); text('8 s', 650, 313);
      result = `hω=${number(values.h * 2)}; ` + t(b('최종 E/E₀', 'Final E/E₀')) + `=${number(samples.at(-1).energy / 2)}. ` + t(b('흰 선: 정확한 에너지 1. 세로축은 자동 조정됩니다.', 'White line: exact energy ratio 1. The vertical axis rescales automatically.'));
    }
    readout.textContent = result;
  }
  for (const descriptor of descriptors) {
    const label = document.createElement('label');
    const caption = document.createElement('span'); caption.textContent = t(descriptor.label);
    const input = document.createElement(descriptor.options ? 'select' : 'input');
    input.setAttribute('aria-label', t(descriptor.label)); input.dataset.control = descriptor.key;
    if (descriptor.options) {
      descriptor.options.forEach(([value, title]) => { const option = document.createElement('option'); option.value = value; option.textContent = title; input.append(option); });
      values[descriptor.key] = descriptor.options.some(([value]) => value === saved?.[descriptor.key]) ? saved[descriptor.key] : descriptor.value;
    } else {
      Object.assign(input, { type: 'range', min: descriptor.min, max: descriptor.max, step: descriptor.step });
      const stored = Number(saved?.[descriptor.key]);
      values[descriptor.key] = Number.isFinite(stored) ? Math.max(descriptor.min, Math.min(descriptor.max, stored)) : descriptor.value;
    }
    input.value = values[descriptor.key];
    const output = document.createElement('output'); output.textContent = String(input.value);
    input.addEventListener(descriptor.options ? 'change' : 'input', () => {
      values[descriptor.key] = descriptor.options ? input.value : Number(input.value);
      output.textContent = input.value; onChange({ ...values }); draw();
    });
    label.append(caption, input, output); form.append(label); inputs.push([input, output, descriptor]);
  }
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'secondary'; reset.textContent = t(b('실험 초기화', 'Reset experiment'));
  reset.onclick = () => {
    for (const [input, output, descriptor] of inputs) { values[descriptor.key] = descriptor.value; input.value = descriptor.value; output.textContent = input.value; }
    onChange({ ...values }); draw();
  };
  container.replaceChildren(canvas, form, readout, reset); draw();
}
