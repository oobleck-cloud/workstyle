// 셈한 유리를 화면에 건다: 굴절은 backdrop-filter 의 SVG 필터로(뒤에 무엇이 있든 그대로 휜다), 광택은 그 위의 캔버스로.
// 재질은 지도 한 장으로 휘고 밝기와 색을 바꾼다. 다른 유리는 Glass 의 parts 에 제 필터를 넣고, 아래의 그림 · 필터 도구를 함께 쓴다
import { bendAt, facetAt, facingOf, filmAt, materialOptics, type Facet, type Optics, type Spot, type Vec } from './lens';
import { memo } from './memo';
import { toneOf, type GlassKind, type GlassRecipe } from './recipe';

const SVG = 'http://www.w3.org/2000/svg';
/** 지도 한 칸(8비트)이 옮길 수 있는 가장 먼 거리(px) */
const REACH = 72;
/** 광택은 실선이 0.8px 이라 화면 배율이 1이어도 두 배로 그린다 */
const FINE = 2;

/** 화면에 걸 수 있는 유리 한 장. parts 는 뒤(SourceGraphic)를 받아 glass 를 내는 필터 조각이고, 그림을 그리지 못하면 null */
export type Glass = Optics & { parts: () => Element[] | null };
/** 판의 크기와 모서리를 재어 유리를 만든다 */
export type GlassMaker = (w: number, h: number, r: number) => Glass;

type Dot = (x: number, y: number, at: number) => void;
/** 가장자리만 훑는다: 안쪽(calm)은 어디나 같으므로 건너뛴다. at 은 칸의 번호 */
export function rim(s: Optics, of: 'bend' | 'film', zoom: number, dot: Dot): void {
  const [x0, y0, x1, y1] = s.calm[of].map((v) => v * zoom);
  const w = s.w * zoom;
  for (let j = 0; j < s.h * zoom; j++) for (let i = 0; i < w; i++) {
    if (j >= y0 && j < y1 && i >= x0 && i < x1) i = Math.ceil(x1);
    if (i < w) dot((i + 0.5) / zoom, (j + 0.5) / zoom, j * w + i);
  }
}
export const rgba = (r: number, g: number, b: number, a: number): number => (((a + 0.5) << 24) | ((b + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
/** 한 색으로 채운 그림과 그 칸들. 캔버스를 쓰지 못하면(시험 환경 등) null */
function sheet(canvas: HTMLCanvasElement, w: number, h: number, fill: number): { cells: Uint32Array; show: () => void } | null {
  [canvas.width, canvas.height] = [w, h];
  const g = canvas.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(w, h);
  return { cells: new Uint32Array(img.data.buffer).fill(fill), show: () => g.putImageData(img, 0, 0) };
}
/** 채운 그림을 주소로 */
export function picture(w: number, h: number, fill: number, draw: (cells: Uint32Array) => void): string {
  const canvas = document.createElement('canvas');
  const p = sheet(canvas, w, h, fill);
  if (!p) return '';
  draw(p.cells);
  p.show();
  return canvas.toDataURL();
}
/** 옮길 거리(px)를 지도 한 칸의 값으로 */
export const step = (v: number): number => 127.5 + (Math.max(-REACH, Math.min(REACH, v)) / REACH) * 127.5;
export const el = (name: string, attrs: Record<string, string | number>, ...kids: Element[]): Element => {
  const e = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, `${v}`);
  e.append(...kids);
  return e;
};
/** 휘지 않는 칸 */
export const STILL = rgba(127.5, 127.5, 0, 255);
const WHITE = rgba(255, 255, 255, 255);

/** 판만 한 그림 */
export const pic = (s: Optics, href: string, result: string): Element => el('feImage', { href, x: 0, y: 0, width: s.w, height: s.h, preserveAspectRatio: 'none', result });
/** 두 그림을 몫대로 더한다: a × k2 + b × k3 + k4 */
export const sum = (a: string, b: string, result: string, [k2, k3, k4] = [1, 1, 0]): Element => el('feComposite', { in: a, in2: b, operator: 'arithmetic', k1: 0, k2, k3, k4, result });
/** 지도대로 휜다 */
export const bent = (from: string, map: string, result: string): Element => el('feDisplacementMap', { in: from, in2: map, scale: REACH * 2, xChannelSelector: 'R', yChannelSelector: 'G', result });

const LUMA = [0.2126, 0.7152, 0.0722];
/** 색 행렬: 색마다 자기 색 × own + 밝기 × gray + base */
const matrix = (from: string, result: string, own: number, gray: number, base: number[]): Element => {
  const rows = base.map((b, i) => [...LUMA.map((l, j) => (i === j ? own : 0) + gray * l), 0, b].join(' '));
  return el('feColorMatrix', { in: from, type: 'matrix', values: `${rows.join(' ')} 0 0 0 0 1`, result });
};
/** 재질의 밝기와 색. mixed 를 받아 glass 를 낸다 */
function tone(r: GlassRecipe): Element[] {
  const [red, green, blue, cover] = r.fill;
  const keep = 1 - cover;
  const fill = [red, green, blue].map((v) => v * cover);
  // 밝은 쪽을 누르지 않으면 곧은 식이라 행렬 하나로 끝난다
  if (r.ceiling === 1) return [matrix('mixed', 'glass', r.saturation * keep, (r.white - r.black - r.saturation) * keep, fill.map((v) => v + r.black * keep))];
  const curve = Array.from({ length: 17 }, (_, i) => toneOf(r, i / 16) * keep).join(' ');
  return [
    // 색은 음수가 될 수 있어 반으로 줄이고 0.5 를 더해 두었다가 되돌린다
    matrix('mixed', 'hue', r.saturation * keep * 0.5, -r.saturation * keep * 0.5, [0.5, 0.5, 0.5]),
    matrix('mixed', 'luma', 0, 1, [0, 0, 0]),
    el('feComponentTransfer', { in: 'luma', result: 'lit' }, ...['R', 'G', 'B'].map((c) => el(`feFunc${c}`, { type: 'table', tableValues: curve }))),
    sum('hue', 'lit', 'toned', [2, 1, -1]),
    matrix('toned', 'glass', 1, 0, fill),
  ];
}
/** 재질의 굴절 지도. coarse 가 1보다 크면 그만큼 줄여 짓는다(변위가 부드러워 늘려 써도 같아 보인다) */
function bendMap(s: Optics, coarse: number): string {
  const [w, h] = [Math.ceil(s.w / coarse), Math.ceil(s.h / coarse)];
  return picture(w, h, STILL, (cells) => {
    const dot: Dot = (x, y, at) => {
      const b = bendAt(s, x, y);
      cells[at] = rgba(step(b.x), step(b.y), 0, 255);
    };
    if (coarse === 1) rim(s, 'bend', 1, dot);
    else cells.forEach((_, i) => dot((((i % w) + 0.5) * s.w) / w, ((Math.floor(i / w) + 0.5) * s.h) / h, i));
  });
}
/** 재질: 흐린 뒤를 한 번에 휘고, 크게 흐린 뒤와 섞고, 밝기와 색을 바꾼다. 결과는 glass */
function material(s: Optics, r: GlassRecipe, coarse = 1): Element[] | null {
  const map = bendMap(s, coarse);
  if (!map) return null;
  const from = r.blur ? 'behind' : 'SourceGraphic';
  const parts = r.blur ? [el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: r.blur, edgeMode: 'duplicate', result: from })] : [];
  parts.push(pic(s, map, 'map'), bent(from, 'map', 'mixed'));
  if (r.softBlur) {
    parts.push(
      el('feGaussianBlur', { in: 'mixed', stdDeviation: r.softBlur, edgeMode: 'duplicate', result: 'soft' }),
      sum('mixed', 'soft', 'half', [1 - r.soft, r.soft, 0]),
      el('feBlend', { in: 'half', in2: 'soft', mode: 'darken', result: 'dark' }),
      sum('half', 'dark', 'mixed', [1 - r.darken, r.darken, 0]),
    );
  }
  return [...parts, ...tone(r)];
}

let made = 0;
const filter = (s: Optics, id: string, parts: Element[]): Element => el('filter', { id, x: 0, y: 0, width: s.w, height: s.h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, ...parts);
/** 재질만의 필터. 모양은 자르지 않으므로 둥근 모서리는 거는 쪽의 border-radius 가 자른다. 크기가 매 프레임 바뀌는 동안에는 coarse 로 지도를 줄인다 */
export function materialFilter(kind: GlassKind, w: number, h: number, r: number, coarse = 1): { id: string; node: Element } | null {
  const s = materialOptics(kind, w, h, r);
  const parts = material(s, s.recipe, coarse);
  const id = `mat-tone-${++made}`;
  return parts && { id, node: filter(s, id, parts) };
}
/** 부품에 거는 재질 유리(useLens.ts) */
export const materialGlass = (kind: GlassKind): GlassMaker => (w, h, r) => {
  const s = materialOptics(kind, w, h, r);
  return { ...s, parts: () => material(s, s.recipe) };
};
/** 유리 한 장의 필터. 돌려준 요소를 문서에 붙이면 url(#id) 로 쓴다 */
export function lensFilter(s: Glass): { id: string; node: Element } | null {
  const parts = s.parts();
  if (!parts) return null;
  const id = `mat-lens-${++made}`;
  // 모양 밖(둥근 모서리 등)은 비운다
  const cut = picture(s.w * FINE, s.h * FINE, WHITE, (cells) => rim(s, 'film', FINE, (x, y, at) => (cells[at] = rgba(255, 255, 255, Math.max(0, Math.min(1, 0.5 - s.distance(x, y))) * 255))));
  parts.push(pic(s, cut, 'cut'), el('feComposite', { in: 'glass', in2: 'cut', operator: 'in' }));
  return { id, node: filter(s, id, parts) };
}

/** 광택의 표: 가장자리까지의 거리(1/8px)와 빛을 마주한 만큼(1/32)마다 색 하나. 빛이 움직이면 다시 셈하지 않고 여기서 꺼낸다 */
const DEPTH = 8;
const DEPTHS = 26 * DEPTH;
const FACES = 65;
const shades = memo<Uint32Array>(8);
const filmOf = (s: Optics, p: Spot, facing: number): number => {
  const c = filmAt(s, p, facing);
  return rgba(c[0] * 255, c[1] * 255, c[2] * 255, c[3] * 255);
};
const tableOf = (s: Optics, patch: boolean): Uint32Array =>
  shades(`${s.name}${patch}`, () => Uint32Array.from({ length: DEPTHS * FACES }, (_, i) => filmOf(s, { x: patch ? s.w / 2 : -1e4, y: s.h, d: 0.5 - Math.floor(i / FACES) / DEPTH }, ((i % FACES) - 32) / 32)));

/** 광택을 그리는 붓. 빛이 움직이면 그 빛으로 다시 부른다 */
export function filmPainter(s: Optics, canvas: HTMLCanvasElement): ((light: Vec) => void) | null {
  const middle = { x: s.w / 2, y: s.h / 2, d: s.distance(s.w / 2, s.h / 2) };
  const page = sheet(canvas, s.w * FINE, s.h * FINE, filmOf(s, middle, 0));
  if (!page) return null;
  // 거의 모든 칸은 표에서 꺼낸다. 표로 정해지지 않는 것(patch 의 edge)만 rare 에 두고 하나씩 셈한다
  const table = new Uint32Array(DEPTHS * FACES * 2);
  table.set(tableOf(s, false));
  if (s.patch) table.set(tableOf(s, true), DEPTHS * FACES);
  const rare: (Facet & { at: number })[] = [];
  const [at, nx, ny, row]: number[][] = [[], [], [], []];
  rim(s, 'film', FINE, (x, y, i) => {
    const p = facetAt(s, x, y);
    page.cells[i] = 0;
    if (p.d >= 0.5) return;
    const patch = s.patch?.(x, y);
    if (patch === 'edge') return void rare.push({ ...p, at: i });
    at.push(i);
    nx.push(p.nx);
    ny.push(p.ny);
    row.push((Math.min(DEPTHS - 1, Math.round((0.5 - p.d) * DEPTH)) + (patch === 'full' ? DEPTHS : 0)) * FACES + 32);
  });
  return (light) => {
    for (let i = 0; i < at.length; i++) page.cells[at[i]] = table[row[i] + Math.round(-(nx[i] * light[0] + ny[i] * light[1]) * 32)];
    for (const p of rare) page.cells[p.at] = filmOf(s, p, facingOf(p, light));
    page.show();
  };
}
