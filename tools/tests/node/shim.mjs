// Node에서 게임 v2 모듈을 불러오기 위한 최소 브라우저 흉내 (검사 전용)
const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), key: i => [...mem.keys()][i] ?? null, get length() { return mem.size; }, clear: () => mem.clear() };
globalThis.window = globalThis;
globalThis.location = { search: '', hostname: 'node-test', href: 'http://node-test/', protocol: 'http:' };
const noop = () => {};
const el = () => ({ style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, addEventListener: noop, removeEventListener: noop, setAttribute: noop, querySelector: () => null, querySelectorAll: () => [], getContext: () => null });
globalThis.document = { addEventListener: noop, removeEventListener: noop, visibilityState: 'visible', createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], body: el(), documentElement: el(), referrer: '' };
globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = noop;
globalThis.Image = class { set src(v) {} };
globalThis.Audio = class { play() { return Promise.resolve(); } pause() {} };
if (!globalThis.navigator) globalThis.navigator = { userAgent: 'node' };
