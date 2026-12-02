import test from 'node:test';
import assert from 'node:assert/strict';
import { normalExperiment, barycentric, perspectiveAttribute, aliasFrequency, raySphere, lambertRadiance, integrateSquare, bezier, oscillator } from '../intermediate/math.js';

const close = (actual, expected, tolerance = 1e-10) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);

test('inverse transpose preserves tangent orthogonality under nonuniform scale', () => {
  const result = normalExperiment(2, 1);
  close(result.correctDot, 0);
  close(result.naiveDot, -0.6);
  assert.throws(() => normalExperiment(0, 1), RangeError);
});
test('barycentric coordinates handle vertices, interior, exterior, winding, and degenerate triangles', () => {
  assert.deepEqual(barycentric([0, 0], [0, 0], [2, 0], [0, 2]), [1, 0, 0]);
  assert.deepEqual(barycentric([0.5, 0.5], [0, 0], [2, 0], [0, 2]), [0.5, 0.25, 0.25]);
  assert.ok(barycentric([3, 3], [0, 0], [2, 0], [0, 2]).some(x => x < 0));
  assert.deepEqual(barycentric([0.5, 0.5], [0, 0], [0, 2], [2, 0]), [0.5, 0.25, 0.25]);
  assert.equal(barycentric([1, 1], [0, 0], [1, 1], [2, 2]), null);
});
test('perspective correction agrees with the analytic midpoint and affine equal-w case', () => {
  close(perspectiveAttribute([0.5, 0.5], [0, 1], [1, 2]), 1 / 3);
  close(perspectiveAttribute([0.2, 0.3, 0.5], [0, 1, 0.4], [2, 2, 2]), 0.5);
  assert.throws(() => perspectiveAttribute([1], [1], [0]), RangeError);
});
test('sampling folds frequencies into the Nyquist interval', () => {
  close(aliasFrequency(13, 16), 3);
  close(aliasFrequency(19, 16), 3);
  close(aliasFrequency(5, 16), 5);
});
test('ray intersection supports outside, inside, tangent, miss, nonunit directions, and ray intervals', () => {
  close(raySphere([0, 0, 3], [0, 0, -1], [0, 0, 0], 1), 2);
  close(raySphere([0, 0, 3], [0, 0, -2], [0, 0, 0], 1), 1);
  close(raySphere([0, 0, 0], [1, 0, 0], [0, 0, 0], 1), 1);
  close(raySphere([1, 0, 3], [0, 0, -1], [0, 0, 0], 1), 3);
  assert.equal(raySphere([2, 0, 3], [0, 0, -1], [0, 0, 0], 1), null);
  assert.equal(raySphere([0, 0, 3], [0, 0, 1], [0, 0, 0], 1), null);
  assert.equal(raySphere([0, 0, 3], [0, 0, -1], [0, 0, 0], 1, 0, 1), null);
});
test('Lambertian hemispherical integral and Monte Carlo estimates match known solutions', () => {
  close(lambertRadiance(0.6, Math.PI), 0.6);
  for (const importance of [false, true]) close(integrateSquare(100000, 7, importance).mean, 1 / 3, 0.003);
  assert.deepEqual(integrateSquare(10, 42), integrateSquare(10, 42));
  assert.equal(integrateSquare(1).standardError, null);
});
test('de Casteljau preserves endpoints and evaluates a cubic midpoint', () => {
  const points = [[0, 0], [0, 2], [2, 2], [2, 0]];
  assert.deepEqual(bezier(points, 0), points[0]);
  assert.deepEqual(bezier(points, 1), points[3]);
  assert.deepEqual(bezier(points, 0.5), [1, 1.5]);
});
test('oscillator integrators exhibit their expected energy behavior and converge with smaller steps', () => {
  const explicit = oscillator(0.1, 'explicit');
  const implicit = oscillator(0.1, 'implicit');
  const symplectic = oscillator(0.1, 'symplectic');
  assert.ok(explicit.at(-1).energy > 2);
  assert.ok(implicit.at(-1).energy < 2);
  assert.ok(symplectic.every(p => p.energy > 1.7 && p.energy < 2.3));
  const error = h => Math.abs(oscillator(h, 'explicit', 1).at(-1).x - Math.cos(2));
  assert.ok(error(0.01) < error(0.1));
  assert.equal(oscillator(0.3, 'symplectic', 8).at(-1).time, 8);
});
