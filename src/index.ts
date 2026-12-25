// 디자인 시스템 부품(Workstyle 판 eb12e334 와 이름 · 변형이 같다). 스타일은 ds.css
export { default as SpacePill } from './SpacePill.vue';
export { default as SpaceDot } from './SpaceDot.vue';
export { default as PropertyRow } from './PropertyRow.vue';
export { default as PageIcon } from './PageIcon.vue';
export { default as BlockRow } from './BlockRow.vue';
export { default as Checkbox } from './Checkbox.vue';
export { default as TodoItem } from './TodoItem.vue';
export { default as Callout } from './Callout.vue';
export { default as MenuItem } from './MenuItem.vue';
export { default as MenuLabel } from './MenuLabel.vue';
export { default as Popover } from './Popover.vue';
export { default as IconShortcut } from './IconShortcut.vue';
export { default as IconButton } from './IconButton.vue';
export { default as FilterChip } from './FilterChip.vue';
export { default as Button } from './Button.vue';
export { default as SelectionToolbar } from './SelectionToolbar.vue';
export { default as Alert } from './Alert.vue';
export { default as Chip } from './Chip.vue';
export { default as PageHeader } from './PageHeader.vue';
export { headPref, headCompact } from './density';
export { default as SettingRow } from './SettingRow.vue';
export { default as Float } from './Float.vue';
// 박스 언어: Surface(흐름 안) · Panel(겹침) + 앵커 자리(useAnchored·placeBox)
export { default as Surface } from './Surface.vue';
export { default as Panel } from './Panel.vue';
export { surfaceClass, panelClass, isGlass, type SurfaceKind, type SurfaceTone, type MaterialKind, type PanelAppearance, type PanelShape } from './box';
// 재질: 떠 있는 부품은 유리가 기본이다. 유리 판 안의 단추는 GlassSolidButton
export { default as Material } from './Material.vue';
export { default as GlassSolidButton } from './GlassSolidButton.vue';
export { GLASS_KINDS, type GlassKind } from './glass/recipe';
export { useLens } from './glass/useLens';
// 떠 있는 부품
export { default as Tooltip } from './Tooltip.vue';
export { default as Toast } from './Toast.vue';
export { default as CommandPalette } from './CommandPalette.vue';
export { default as AgentIsland } from './AgentIsland.vue';
export { default as Island } from './Island.vue';
export { useAnchored, type AnchoredOptions } from './useAnchored';
export { placeBox, type Place, type Size } from './place';
export { default as Icon } from './Icon.vue';
export { ICONS, type IconName } from './icons';
