# workstyle

`@oobleck/workstyle`. 다크 토큰, 화면 스타일(`ds.css`), Vue 킷, React 킷.

워크벤치가 Vue 킷을 쓴다. Seed 스튜디오와 소싱 OS 는 색 토큰(`colors.css`)만 쓴다. 컬렉션 뷰(`@oobleck/collection-views`)는 React 킷을 부품 자리에 끼운다(`kit/workstyle`).

```json
{ "@oobleck/workstyle": "github:oobleck-cloud/workstyle" }
```

## 박스 언어 — Surface · Panel

systheme(`PRIMITIVES.md`)과 같은 말로 보이는 박스를 둘로 나눈다(`src/box.ts`, 클래스는 `ds.css`).

| | 뜻 | 변형 | 예 |
| --- | --- | --- | --- |
| `Surface` | 흐름 안에 붙어 자리를 차지한다. 옆·아래 것을 민다. 그림자 없음 | `kind` section · connected, `tone` default · subtle · inverse | 카드, 설정 묶음, 입력칸 위 안내 줄 |
| `Panel` | 겹쳐 뜬다. 자리를 차지하지 않는다. 그림자로 떠 있음을 말한다 | `appearance` solid · glass, `shape` overlay · list · compact · dialog · pill | 메뉴, 고르개 목록, 토스트, 대화창, 입력칸 위 알약 |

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
- 스타일 `src/react/ws.css` 는 `ds.css` 에서 만든다(`npm run css`). 모든 클래스에 `ws-` 를 붙이고, 요소 규칙(button·svg·*)은 `.ws-scope` 안에만, 부품 규칙은 `@layer components` 에 넣어 Tailwind 앱(MVOS)의 `.row`·`.grow` 와 겹치지 않고 유틸리티 className 이 이긴다. `ds.css` 를 고치면 다시 만든다(`npm run check` 가 어긋남을 잡는다).
- 떠 있는 층(Select·Tooltip 의 `Float`)은 body 로 나가며 스스로 `ws-scope` 다.
