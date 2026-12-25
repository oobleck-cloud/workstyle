// 앵커에 붙는 Panel 의 자리(Vue useAnchored·Float, React Float 가 함께 쓴다). 화면 밖이면 PAD 안으로 밀어 넣는다.
//  - top-* · bottom-*: 앵커 위·아래에 gap 만큼 띄운다. 그쪽 자리가 모자라면 넓은 쪽으로 뒤집는다
//  - right-start: 앵커 오른쪽(자리가 없으면 왼쪽)
//  - over-*: 앵커의 아랫변에 맞춰 앵커 띠 위에 겹친다(뒤집지 않는다). 흐름 안 줄(Surface)의 빈 끝자리에 Panel 을 얹을 때
export type Place = 'bottom-start' | 'bottom-end' | 'bottom-center' | 'top-start' | 'top-end' | 'top-center' | 'right-start' | 'over-start' | 'over-end';
export type AnchorRect = Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right' | 'width'>;

export type Size = { w: number; h: number };

export const PAD = 8;

function across(a: AnchorRect, w: number, place: Place) {
  if (place.endsWith('end')) return a.right - w;
  if (place.endsWith('center')) return a.left + (a.width - w) / 2;
  return a.left;
}

export function placeBox(a: AnchorRect, { w, h }: Size, place: Place, gap: number, view: Size): { top: number; left: number } {
  const { w: vw, h: vh } = view;
  let top: number, left: number;
  if (place === 'right-start') {
    left = a.right + gap + w <= vw - PAD ? a.right + gap : a.left - gap - w;
    top = a.top;
  } else if (place.startsWith('over')) {
    top = a.bottom - h;
    left = across(a, w, place);
  } else {
    const below = vh - a.bottom - gap - PAD, above = a.top - gap - PAD;
    const up = place.startsWith('top') ? above >= h || above >= below : below < h && above > below;
    top = up ? a.top - gap - h : a.bottom + gap;
    left = across(a, w, place);
  }
  return { top: Math.max(PAD, Math.min(top, vh - PAD - h)), left: Math.max(PAD, Math.min(left, vw - PAD - w)) };
}
