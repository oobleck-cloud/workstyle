import { describe, expect, it } from 'vitest';
import { placeBox } from '../src/place';
import { panelClass, surfaceClass } from '../src/box';

// 앵커: 화면(1000×800) 아래쪽 입력칸 띠. 높이 32, 가로 100~860
const a = { top: 600, bottom: 632, left: 100, right: 860, width: 760 };
const at = (place: Parameters<typeof placeBox>[2], w = 120, h = 28) => placeBox(a, { w, h }, place, 8, { w: 1000, h: 800 });

describe('placeBox', () => {
  it('top-end 는 앵커 위에 gap 만큼 띄우고 오른쪽 끝을 맞춘다', () => {
    expect(at('top-end')).toEqual({ top: 600 - 8 - 28, left: 860 - 120 });
  });
  it('over-end 는 앵커 띠에 겹쳐 아랫변을 맞춘다(위로 밀어 올리지 않는다)', () => {
    expect(at('over-end')).toEqual({ top: 632 - 28, left: 740 });
    expect(at('over-start')).toEqual({ top: 604, left: 100 });
  });
  it('bottom 쪽 자리가 모자라면 위로 뒤집는다', () => {
    expect(at('bottom-start', 120, 300).top).toBe(600 - 8 - 300);
  });
  it('가운데 맞춤과 화면 안으로 밀어 넣기', () => {
    expect(at('top-center').left).toBe(100 + (760 - 120) / 2);
    expect(placeBox({ ...a, right: 990 }, { w: 200, h: 28 }, 'over-end', 8, { w: 1000, h: 800 }).left).toBe(790);
    expect(placeBox({ ...a, left: 0 }, { w: 200, h: 28 }, 'over-start', 8, { w: 1000, h: 800 }).left).toBe(8);
  });
});

describe('박스 언어 클래스', () => {
  it('기본값과 변형', () => {
    expect(surfaceClass()).toBe('surface surface-section');
    expect(surfaceClass('connected', 'subtle')).toBe('surface surface-connected surface-subtle');
    expect(panelClass()).toBe('panel panel-solid panel-overlay');
    expect(panelClass('glass', 'pill')).toBe('panel panel-glass panel-pill');
  });
});
