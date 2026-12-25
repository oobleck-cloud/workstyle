import { createApp, h, nextTick, ref, type VNode } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { AgentIsland, Button, CommandPalette, FilterChip, GLASS_KINDS, IconButton, IconShortcut, Island, Panel, Popover, SelectionToolbar, Toast, Tooltip, type MaterialKind } from '../src/index';

const apps: (() => void)[] = [];
function mount(render: () => VNode): HTMLElement {
  const el = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render });
  app.mount(el);
  apps.push(() => (app.unmount(), el.remove()));
  return el;
}
afterEach(() => apps.splice(0).forEach((f) => f()));

describe('도구 줄 부품', () => {
  it('FilterChip applied 와 add', () => {
    const applied = mount(() => h(FilterChip, { label: '상태: 진행 중' }));
    expect(applied.querySelector('.filter-chip.applied')?.textContent).toContain('상태: 진행 중');
    const add = mount(() => h(FilterChip, { state: 'add', label: '필터' }));
    expect(add.querySelector('.filter-chip.add')?.textContent).toContain('필터');
  });

  it('Button kind 와 size sm 이 기본', () => {
    const primary = mount(() => h(Button, { kind: 'primary' }, () => '확인'));
    const btn = primary.querySelector('button')!;
    expect(btn.className).toContain('primary');
    expect(btn.className).toContain('sm');
    expect(btn.textContent).toContain('확인');
    const ghost = mount(() => h(Button, { kind: 'ghost', state: 'disabled' }, () => '버튼'));
    const g = ghost.querySelector('button')!;
    expect(g.className).not.toContain('ghost');
    expect(g.disabled).toBe(true);
  });

  it('IconShortcut active 와 IconButton sm', () => {
    const sc = mount(() => h(IconShortcut, { icon: 'filter', label: '필터', count: 2 }));
    const b = sc.querySelector('button')!;
    expect(b.className).toContain('icon-shortcut');
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.querySelector('.count')?.textContent).toBe('2');
    const ib = mount(() => h(IconButton, { size: 'sm', label: '보기 메뉴' }, () => '…'));
    expect(ib.querySelector('button')!.className).toContain('icon sm');
  });

  it('SelectionToolbar kind text 와 records', () => {
    const text = mount(() => h(SelectionToolbar, { active: ['bold'] }));
    expect(text.querySelector('[aria-label="글 꾸미기"]')).toBeTruthy();
    expect(text.querySelector('[aria-pressed="true"]')?.textContent).toBe('B');
    const records = mount(() => h(SelectionToolbar, { kind: 'records', count: '3개 고름' }));
    const bar = records.querySelector('[aria-label="고른 기록"]')!;
    expect(bar.querySelector('.count')?.textContent).toBe('3개 고름');
    expect(bar.textContent).toContain('적용');
    expect(bar.textContent).not.toContain('승인 요청');
    expect(bar.querySelector('.primary')).toBeTruthy();
  });
});

describe('재질', () => {
  /** 겹쳐 뜨는 부품 */
  const floating = (material?: MaterialKind): VNode[] => [
    h(Popover, { label: '그룹', material }),
    h(Panel, { title: '판 제목', material }),
    h(SelectionToolbar, { material }),
    h(SelectionToolbar, { kind: 'records', material }),
    h(CommandPalette, { modelValue: '', material }),
    h(AgentIsland, { initial: 'W', task: '읽는 중', percent: 40, material }),
    h(Tooltip, { label: '레이블', material }),
    h(Toast, { material }, () => '메시지'),
  ];
  /** 흐름 안에 놓이는 부품 */
  const inflow = (material?: MaterialKind): VNode[] => [h(Island, { material }), h(Button, { size: 'lg', material }, () => '표 받기')];
  const glassOf = (nodes: VNode[]): boolean[] => [...mount(() => h('div', nodes)).firstElementChild!.children].map((el) => el.classList.contains('mat-glass') && el.querySelectorAll('.mat-film').length === 1);

  it('떠 있는 부품은 유리가 기본이고 흐름 안의 부품은 불투명이 기본이다', () => {
    expect(glassOf(floating())).toEqual(floating().map(() => true));
    expect(glassOf(inflow())).toEqual(inflow().map(() => false));
  });
  it('solid 는 유리를 걸지 않고, glass 와 재질 이름은 저마다 유리 하나를 건다', () => {
    const solid = mount(() => h('div', [...floating('solid'), ...inflow('solid')]));
    expect(solid.querySelectorAll('.mat-glass, .mat-film')).toHaveLength(0);
    for (const material of ['glass', ...GLASS_KINDS] as const) expect(glassOf([...floating(material), ...inflow(material)])).not.toContain(false);
  });
  it('유리 Popover 는 앱이 제 재질을 거는 .popover 를 쓰지 않는다', () => {
    expect(mount(() => h(Popover)).querySelector('.popover')).toBeNull();
    expect(mount(() => h(Popover, { material: 'solid' })).querySelector('.popover')).not.toBeNull();
  });
  it('막은 유리 단추는 눌리지 않고, Panel 은 제목을 이름으로 쓴다', () => {
    const el = mount(() => h('div', [h(Button, { state: 'disabled', material: 'glass' }, () => '표 받기'), h(Panel, { title: '판 제목' }, () => '본문')]));
    expect(el.querySelector('button')!.disabled).toBe(true);
    expect(el.querySelector('section')?.getAttribute('aria-label')).toBe('판 제목');
  });
  it('재질을 바꾸면 유리를 걸고 걷는다. 안의 내용은 그대로다', async () => {
    const material = ref<'solid' | 'glass'>('solid');
    const el = mount(() => h(CommandPalette, { modelValue: '케이스', material: material.value }));
    const input = el.querySelector('input')!;
    material.value = 'glass';
    await nextTick();
    expect(el.querySelectorAll('.mat-film')).toHaveLength(1);
    material.value = 'solid';
    await nextTick();
    expect(el.querySelectorAll('.mat-film, .mat-glass')).toHaveLength(0);
    expect(el.querySelector('input')).toBe(input);
  });
});
