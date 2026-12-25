/** 많이 쌓이면 통째로 비우는 작은 기억 */
export function memo<T>(cap = 200): (key: string, make: () => T) => T {
  const m = new Map<string, T>();
  return (key, make) => {
    if (m.has(key)) return m.get(key) as T;
    const v = make();
    if (m.size > cap) m.clear();
    m.set(key, v);
    return v;
  };
}
