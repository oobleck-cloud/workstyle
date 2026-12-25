import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REST, bendAt, facetAt, facingOf, filmAt, lightFrom, materialOptics, type Optics } from '../src/glass/lens';
import { GLASS_KINDS, recipeAt, toneOf } from '../src/glass/recipe';

/** 재질마다 단추만 한 것과 글판만 한 것 */
const plates = GLASS_KINDS.flatMap((kind) => [materialOptics(kind, 156, 52, 26), materialOptics(kind, 320, 200, 18)]);
const film = (s: Optics, x: number, y: number, light = REST): number[] => {
  const p = facetAt(s, x, y);
  return filmAt(s, p, facingOf(p, light));
};

describe('재질', () => {
  it('값은 짧은 변을 따라 정해지고 양 끝에서 멈춘다', () => {
    expect([10, 44, 110, 900].map((side) => Math.round(recipeAt('frosted', side).bend))).toEqual([14, 22, 55, 60]);
    expect([10, 900].map((side) => recipeAt('frosted', side).reach)).toEqual([7, 20]);
  });
  it('가운데는 휘지 않고 가장자리는 안쪽에서 당겨 온다', () => {
    for (const s of plates) {
      const mid = bendAt(s, s.w / 2, s.h / 2);
      expect(Math.hypot(mid.x, mid.y)).toBe(0);
      expect(bendAt(s, 1, s.h / 2).x).toBeGreaterThan(5);
      expect(bendAt(s, s.w / 2, s.h - 1).y).toBeLessThan(-5);
    }
  });
  it('셈을 건너뛰는 안쪽(calm)은 정말로 휘지 않고 광택이 고르다', () => {
    for (const s of plates.filter((p) => p.h === 200)) {
      const flat = film(s, 160, 100);
      const around = ([x0, y0, x1, y1]: number[]): number[][] => [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [160, y0], [160, y1]];
      for (const [x, y] of around(s.calm.bend)) {
        const b = bendAt(s, x, y);
        expect(Math.hypot(b.x, b.y)).toBeLessThan(0.01);
      }
      for (const [x, y] of around(s.calm.film)) film(s, x, y).forEach((v, i) => expect(v).toBeCloseTo(flat[i], 2));
    }
  });
  it('지도에 담을 수 있는 거리(filter.ts 의 REACH)를 넘지 않는다', () => {
    const reach = Number(/REACH = (\d+)/.exec(readFileSync('src/glass/filter.ts', 'utf8'))?.[1]);
    let far = 0;
    for (const s of plates) for (let y = 0; y < s.h; y += 2) for (let x = 0; x < s.w; x += 2) {
      const b = bendAt(s, x + 0.5, y + 0.5);
      far = Math.max(far, Math.abs(b.x), Math.abs(b.y));
    }
    expect(far).toBeGreaterThan(40);
    expect(far).toBeLessThan(reach);
  });
  it('테는 빛을 마주한 쪽이 밝고, dense 는 맞은편이 빛나지 않는다. 밖에는 얹지 않는다', () => {
    const [clear, dense] = [materialOptics('clear', 320, 200, 18), materialOptics('dense', 320, 200, 18)];
    const at = (s: Optics, y: number): number => film(s, 160, y, [0, 1])[3];
    expect(at(clear, 0.75)).toBeGreaterThan(0.2);
    expect(at(clear, 199.25)).toBeCloseTo(at(clear, 0.75), 2);
    expect(at(dense, 0.75)).toBeGreaterThan(0.05);
    expect(at(dense, 199.25)).toBe(0);
    expect(film(clear, 1, 1)[3]).toBe(0);
    expect(Math.hypot(...lightFrom(0.2, 0.9))).toBeCloseTo(1, 6);
  });
  // 부품의 glass 가 고르는 두 재질. 뒤가 흰색이어도 흰 글자가 4.5:1 을 넘는다
  it.each(['dense', 'smoke'] as const)('%s 는 흰 바탕 위에서도 흰 글자가 읽힌다', (kind) => {
    const r = recipeAt(kind, 200);
    const seen = toneOf(r, 1) * (1 - r.fill[3]) + r.fill[0] * r.fill[3];
    expect(1.05 / (((seen + 0.055) / 1.055) ** 2.4 + 0.05)).toBeGreaterThan(4.5);
  });
});

describe('유리 스타일', () => {
  const read = (f: string): string => readFileSync(`src/${f}`, 'utf8');
  const missing = (css: string, defs: string[]): string[] => {
    const all = `${defs.map(read).join('\n')}\n${css}`;
    const used = new Set([...css.matchAll(/var\((--[\w-]+)\s*\)/g)].map((m) => m[1]));
    return [...used].filter((v) => v !== '--mat-lens' && !all.includes(`${v}:`));
  };
  it('Vue 킷이 쓰는 토큰이 모두 정의돼 있다', () => {
    expect(missing(read('glass.css') + read('ds.css'), ['tokens.css', 'colors.css', 'material.css', 'motion.css'])).toEqual([]);
  });
  it('React 킷이 쓰는 토큰이 모두 정의돼 있다', () => {
    expect(missing(read('react/ws.css'), ['colors.css', 'material.css', 'motion.css', 'react/react.css'])).toEqual([]);
  });
  it('유리는 칸 단위(steps)로 움직이지 않는다', () => {
    expect(read('glass.css').replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/steps\(/);
  });
});
