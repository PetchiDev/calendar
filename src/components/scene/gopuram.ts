import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
  const geo = new THREE.BoxGeometry(w, h, d);
  geo.translate(x, y, z);
  return geo;
};

const kalasam = (x: number, y: number, z: number, scale: number) => {
  const points: [number, number][] = [
    [0.001, 0],
    [0.14, 0.02],
    [0.1, 0.1],
    [0.17, 0.2],
    [0.13, 0.33],
    [0.05, 0.4],
    [0.09, 0.46],
    [0.02, 0.62],
    [0.001, 0.66],
  ];
  const geo = new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r * scale, h * scale)), 12);
  geo.translate(x, y, z);
  return geo;
};

export const createGopuramGeometry = (tiers: number) => {
  const stone: THREE.BufferGeometry[] = [];
  const gold: THREE.BufferGeometry[] = [];
  let w = 6.6;
  let d = 3.8;
  let y = 0;
  stone.push(box(w + 0.9, 0.5, d + 0.9, 0, 0.25, 0));
  y = 0.5;
  stone.push(box(w, 1.9, d, 0, y + 0.95, 0));
  stone.push(box(1.3, 1.5, 0.06, 0, y + 0.75, d / 2 + 0.04));
  y += 1.9;
  stone.push(box(w + 0.32, 0.12, d + 0.32, 0, y, 0));
  for (let i = 0; i < tiers; i += 1) {
    const h = 0.86 - i * 0.04;
    stone.push(box(w, h, d, 0, y + h / 2 + 0.06, 0));
    stone.push(box(w + 0.3, 0.1, d + 0.3, 0, y + h + 0.1, 0));
    const count = Math.max(5, Math.round(w / 0.48));
    for (let k = 0; k < count; k += 1) {
      const x = -w / 2 + ((k + 0.5) * w) / count;
      stone.push(box(0.14, h * 0.7, 0.14, x, y + h * 0.46, d / 2 + 0.06));
      if (k % 2 === 0) {
        stone.push(box(0.2, 0.26, 0.16, x, y + h + 0.28, d / 2 + 0.04));
        gold.push(box(0.1, 0.07, 0.17, x, y + h + 0.44, d / 2 + 0.04));
      }
    }
    const sides = Math.max(3, Math.round(d / 0.55));
    for (let k = 0; k < sides; k += 1) {
      const z = -d / 2 + ((k + 0.5) * d) / sides;
      [-1, 1].forEach((s) => stone.push(box(0.14, h * 0.7, 0.14, (s * w) / 2 + s * 0.06, y + h * 0.46, z)));
    }
    y += h + 0.12;
    w *= 0.85;
    d *= 0.82;
  }
  const vault = new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.3, 16, 1, false, 0, Math.PI);
  vault.rotateZ(Math.PI / 2);
  vault.rotateX(Math.PI / 2);
  vault.scale(1, 1.25, 1);
  vault.translate(0, y, 0);
  stone.push(vault);
  const finials = Math.max(5, Math.round(w / 0.62));
  for (let k = 0; k < finials; k += 1) {
    const x = -w / 2 + ((k + 0.5) * w) / finials;
    gold.push(kalasam(x, y + d * 0.74, 0, 0.82));
  }
  const toNonIndexed = (list: THREE.BufferGeometry[]) => {
    const prepared = list.map((g) => {
      const out = g.index ? g.toNonIndexed() : g;
      out.deleteAttribute('uv');
      out.computeVertexNormals();
      return out;
    });
    const merged = mergeGeometries(prepared, false);
    list.forEach((g) => g.dispose());
    prepared.forEach((g) => g.dispose());
    return merged;
  };
  return { stone: toNonIndexed(stone), gold: toNonIndexed(gold) };
};
