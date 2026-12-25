# workstyle

`@oobleck/workstyle`. 리퀴드글래스를 바탕에 둔 기본 UI: 다크 토큰, 유리 재질, 화면 스타일(`ds.css`), Vue 킷, React 킷.

다른 디자인 시스템의 기판이다. [Quidot](https://github.com/oobleck-cloud/quidot)은 이것을 그대로 쓰고 「픽셀아트 위에 겹쳐진 리퀴드글래스」를 더한다. 픽셀이나 특정 제품에 매인 것은 여기 두지 않는다.

```json
{ "@oobleck/workstyle": "github:oobleck-cloud/workstyle" }
```

```ts
import '@oobleck/workstyle/tokens.css';
import '@oobleck/workstyle/ds.css';
import { Button, Popover } from '@oobleck/workstyle';
```

`tokens.css`는 색·간격과 함께 유리(`material.css`)와 모션(`motion.css`) 토큰을 불러오고, `ds.css`는 유리 부품(`glass.css`)을 불러온다. 색만 쓰는 곳(Seed 스튜디오, 소싱 OS)은 `colors.css`를 쓴다.

## 재질: 떠 있는 것은 유리, 흐름 안은 불투명

부품은 `material`을 받는다. `solid`는 불투명이고, `glass`는 그 부품에 정해 둔 유리다. 다른 느낌이 필요하면 재질 이름을 직접 준다.

| | 기본 | 부품 |
| --- | --- | --- |
| 겹쳐 뜬다 | `glass` | `Panel`, `Popover`, `Tooltip`, `Toast`, `CommandPalette`, `SelectionToolbar`, `AgentIsland`. React는 `Panel`, `Popover`, `Select`의 목록, `Tooltip` |
| 흐름 안에 놓인다 | `solid` | `Island`, `Button`(Vue). 입력칸·표·목록·긴 글은 유리를 받지 않는다 |

| `material` | 느낌 | `glass`일 때 이 재질을 쓰는 부품 |
| --- | --- | --- |
| `dense` | 짙은. 거의 불투명해 글이 읽힌다 | 아래 둘을 뺀 모두 |
| `smoke` | 연기. 뒤를 가라앉히고 또렷이 비친다 | `Button`, `Tooltip` |
| `frosted` | 서리. 뒤를 흐린다. 뒤가 밝으면 흰 글자가 묻힌다 | |
| `clear` | 맑은. 거의 흐리지 않는 렌즈 | |
| `bubble` | 방울. 흐림 없이 테만 빛난다 | |

- 이름과 값은 canvas의 유리 효과 「재질」 1판(어두운 모양)과 같다(`src/glass/recipe.ts`). 재질의 판은 한 번 내면 고치지 않고 새 판을 더한다.
- 유리 위에 유리를 겹치지 않는다. 유리 판 안의 단추는 `GlassSolidButton`이나 보통 `Button`을 쓴다. 판 안의 회색 단계(`--n2`~`--n4`)는 비치는 흰색으로 바뀐다.
- 유리인 `Button`은 `kind`를 따르지 않는다.
- 앱이 `.popover`에 제 재질을 거는 곳(워크벤치)은 `material="solid"`를 준다. 유리 `Popover`의 클래스는 `.mat-popover`다.
- 새 부품은 겉을 `Material`로 감싼다.

### 뒤를 꺾는 방법

| 파일(`src/glass`) | 하는 일 |
| --- | --- |
| `recipe.ts` | 재질 다섯의 값. 판의 짧은 변에 따라 정해진다 |
| `edge.ts` | 둥근 네모의 가장자리까지의 거리와 법선 |
| `lens.ts` | 굴절과 광택의 식. 유리 한 장을 `Optics`로 적는다. 그리지 않는다 |
| `filter.ts` | 굴절 지도를 `backdrop-filter`의 SVG 필터로 만들고 광택을 캔버스에 칠한다 |
| `attach.ts` | 요소에 걸고, 크기와 가리키는 자리(빛)를 따라간다. 화면 틀을 모른다 |
| `useLens.ts` | Vue용 껍데기. React는 `react/Material.tsx` |

재질이 아닌 유리(Quidot의 탑승권 등)는 `Glass`를 만드는 함수를 `useLens`에 주면 된다.

- Chromium이 아니거나 「투명도 줄이기」·「대비 높이기」를 켜면 굴절을 걸지 않고 토큰의 바탕(`--glass-panel` 등)을 쓴다.
- 조상에 `filter`, `opacity`, `mask`가 걸리면 그 안의 것만 비친다. 같은 쌓임 맥락에 `mix-blend-mode`를 쓰는 형제가 있어도 그렇다.

## 박스 언어 — Surface · Panel

systheme(`PRIMITIVES.md`)과 같은 말로 보이는 박스를 둘로 나눈다(`src/box.ts`, 클래스는 `ds.css`).

| | 뜻 | 변형 | 예 |
| --- | --- | --- | --- |
| `Surface` | 흐름 안에 붙어 자리를 차지한다. 옆·아래 것을 민다. 그림자 없음 | `kind` section · connected, `tone` default · subtle · inverse | 카드, 설정 묶음, 입력칸 위 안내 줄 |
| `Panel` | 겹쳐 뜬다. 자리를 차지하지 않는다. 그림자로 떠 있음을 말한다 | `material`(위), `shape` overlay · list · compact · dialog · pill | 메뉴, 고르개 목록, 토스트, 대화창, 입력칸 위 알약 |

Panel 은 겉모습만 정하고, 놓는 자리는 따로 고른다.

- 늘 떠 있는 섬(닫히지 않음): `useAnchored({ anchor, panel, place })` 가 주는 `style` 을 fixed 층 안의 Panel 에 건다.
- 열고 닫는 메뉴·고르개: `Float`(body 로 옮기기 + 바깥 누름·Esc 닫기) 안에 Panel.
- 부모 층 기준: 부모에 position 을 두고 absolute.

자리(`place`)는 `top|bottom-start|center|end`, `right-start`, 그리고 `over-start|end` 다. `over-*` 는 앵커 띠에 겹쳐 아랫변을 맞춘다. 흐름 안 줄(Surface)의 빈 끝자리에 Panel 을 얹어, 그 줄 위로 한 줄을 더 쌓지 않게 할 때 쓴다.

## React 킷

```tsx
import '@oobleck/workstyle/react.css'
import { Button, Select } from '@oobleck/workstyle/react'

<div className="ws-scope">
  <Button kind="primary">적용</Button>
</div>
```

- 이름·변형은 Vue 킷과 같다(Button kind ghost|secondary|primary|danger, size sm|md|lg …).
- 스타일 `src/react/ws.css` 는 `glass.css` 와 `ds.css` 에서 만든다(`npm run css`). 모든 클래스에 `ws-` 를 붙이고, 요소 규칙(button·svg·*)은 `.ws-scope` 안에만, 부품 규칙은 `@layer components` 에 넣어 Tailwind 앱(MVOS)의 `.row`·`.grow` 와 겹치지 않고 유틸리티 className 이 이긴다. 둘을 고치면 다시 만든다(`npm run check` 가 어긋남을 잡는다).
- 떠 있는 층(Select·Tooltip 의 `Float`)은 body 로 나가며 스스로 `ws-scope` 다.
