import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 꼬리표 색: 노션 9색(Seed 편집기 글·블록 색과 같은 이름·차례)과 teal. 색 토큰과 .tag 클래스가 빠짐없이 있는지
const NAMES = ['gray', 'brown', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'red', 'teal'];
const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

describe('꼬리표 색', () => {
  it('색마다 글자·바탕 토큰과 .tag 클래스가 있고, 차례가 편집기와 같다', () => {
    const colors = read('../src/colors.css');
    const ds = read('../src/ds.css');
    const tokens = [...colors.matchAll(/--tag-([a-z]+):/g)].map((m) => m[1]);
    expect(tokens).toEqual(NAMES);
    for (const name of NAMES) {
      expect(colors).toMatch(new RegExp(`--tag-${name}-bg: `));
      expect(ds).toContain(`.tag.${name} { background: var(--tag-${name}-bg); color: var(--tag-${name}); }`);
    }
    expect(read('../src/react/ws.css')).toContain('.ws-tag.ws-pink');
  });
});
