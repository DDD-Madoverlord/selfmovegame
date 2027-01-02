/* ==========================================================================
   PROJECT: MAD OVERLORD // 앱 밖에 둔 파일 (D-162, 2026-12-13 — 앱 용량 100MB 아래)
   앱판(app/build_www.py)은 구역 배경음 · 스토리 인트로 컷(구역 2~10)을 앱에 넣지 않고 서버에 둔다.
   window.madOverlordRemote = { base: 'https://…/', files: { '<경로>': [SHA-256, 크기], … } } (빌드가 index.html에 넣음)
   - 앱: 네이티브 RemoteFiles.get(RemoteFilesPlugin.java)이 받아 앱 저장 공간에 두고(체크섬 확인 · 한 번 받으면 그대로),
     Capacitor.convertFileSrc 주소(앱과 같은 출처 — 배경음을 WebAudio에 연결해도 막히지 않음)를 돌려줌
   - 목록이 없으면(모두 넣은 앱 · 개발 PC · 검사) 경로 그대로 — 지금처럼 같은 서버에서 읽음
   - 못 받으면 null (인터넷 없음 등) → 부르는 쪽이 대신할 것을 씀(구역 곡 → battle 곡, 인트로 → 이번엔 건너뜀). 30초 뒤 다시 시도할 수 있음
   ========================================================================== */

const RETRY_MS = 30000;
const ready = new Map();    // 경로 → 받은 주소 (string)
const pending = new Map();  // 경로 → Promise<string|null>
const failedAt = new Map(); // 경로 → 못 받은 시각 (ms)

function manifest() {
    const m = typeof window !== 'undefined' ? window.madOverlordRemote : null;
    return m && m.base && m.files ? m : null;
}

/** 앱 밖에 둔 파일인가 */
export function isRemote(path) {
    return !!manifest()?.files[path];
}

/** 이미 받아 둔 주소 (없으면 null) — 앱 밖 파일이 아니면 경로 그대로 */
export function cachedUrl(path) {
    if (!isRemote(path)) return path;
    return ready.get(path) || null;
}

/** 받아서 쓸 주소 → Promise<string|null> (앱 밖 파일이 아니면 경로 그대로).
    again: 방금(30초 안) 못 받았어도 다시 시도 — 사람이 직접 고른 것(인트로 다시 보기 등) */
export function remoteUrl(path, again = false) {
    const m = manifest();
    const entry = m?.files[path];
    if (!entry) return Promise.resolve(path);
    if (ready.has(path)) return Promise.resolve(ready.get(path));
    if (pending.has(path)) return pending.get(path);
    if (!again && Date.now() - (failedAt.get(path) ?? -1e12) < RETRY_MS) return Promise.resolve(null);
    const cap = window.Capacitor;
    const plugin = cap?.Plugins?.RemoteFiles;
    const job = (plugin
        ? plugin.get({ url: m.base + path, path, sha256: entry[0], size: entry[1] }).then(r => cap.convertFileSrc(r.path))
        : Promise.resolve(m.base + path))   // 네이티브가 없는 곳(브라우저에서 앱판 시험): 서버 주소 그대로
        .then(url => { ready.set(path, url); return url; })
        .catch(() => { failedAt.set(path, Date.now()); return null; })
        .finally(() => pending.delete(path));
    pending.set(path, job);
    return job;
}

/** 여러 개를 받아 둠 → Promise<Map(경로 → 주소|null)> (동시에 n개씩) */
export async function remoteUrls(paths, n = 3, again = false) {
    const out = new Map();
    const list = [...new Set(paths)];
    let i = 0;
    const worker = async () => {
        while (i < list.length) {
            const p = list[i++];
            out.set(p, await remoteUrl(p, again));
        }
    };
    await Promise.all(Array.from({ length: Math.min(n, list.length) }, worker));
    return out;
}

let prefetching = null;
/** 앱 밖 파일을 모두 뒤에서 하나씩 받아 둠 (메인 화면이 뜬 뒤 — 다음에 쓸 때 바로, 인터넷이 없어도). 이미 받은 것은 바로 넘어감 */
export function prefetchRemote(first = []) {
    const m = manifest();
    if (!m || prefetching) return prefetching;
    const order = [...first.filter(p => m.files[p]), ...Object.keys(m.files).sort()];
    prefetching = remoteUrls(order, 1);
    return prefetching;
}

/** 검사용: 받은 상태 비우기 */
export function _resetRemote() {
    ready.clear();
    pending.clear();
    failedAt.clear();
    prefetching = null;
}
