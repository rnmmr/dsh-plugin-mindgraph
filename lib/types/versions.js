/** Defer an empty-history call so it never reads a pristine document as "loaded". */
const EMPTY = { current: 0, versions: [] };
/** One open KV unit per context, shared by every session projection. */
const versionsUnitByContext = new WeakMap();
export function applyMindGraphVersionsService(ctx) {
    ctx.provide('mindgraphVersions', {
        session(sessionId) {
            return createVersionsProjection(ctx, sessionId);
        },
    });
}
/** The per-session storage key for one node's history. */
const recordKey = (sessionId, nodeId) => `${sessionId}:${nodeId}`;
/** The storage layout stores ONE record per session whose value is a nodeId →
      history map (single putRecord per session; load seeds from it). */
function createVersionsProjection(ctx, sessionId) {
    let cache;
    const openUnit = async () => {
        const cached = versionsUnitByContext.get(ctx);
        if (cached !== undefined)
            return cached;
        const opening = (async () => {
            const storage = ctx.get('storage');
            if (storage === undefined) {
                throw new Error('mindgraph-versions: storage service is not provided');
            }
            const backend = storage.backend.get('json');
            if (backend.kv === undefined) {
                throw new Error('mindgraph-versions: json storage backend has no kv facet');
            }
            return backend.kv.open({
                name: 'mindgraph_versions',
                version: 1,
                tables: ['revisions'],
                hasGlobal: false,
            });
        })();
        versionsUnitByContext.set(ctx, opening);
        return opening;
    };
    /** In-memory history map, seeded from storage on first read. */
    const load = async () => {
        if (cache !== undefined)
            return cache;
        const unit = await openUnit();
        const { tables } = await unit.loadAll();
        const rows = tables.revisions;
        const map = new Map();
        if (rows !== null && typeof rows === 'object') {
            for (const [key, raw] of Object.entries(rows)) {
                if (typeof raw !== 'object' || raw === null)
                    continue;
                const value = raw;
                if (typeof value.current !== 'number' || !Array.isArray(value.versions))
                    continue;
                const versions = value.versions.filter((v) => typeof v === 'object' && v !== null
                    && typeof v.revision === 'number'
                    && Array.isArray(v.lines)
                    && v.lines.every(line => typeof line === 'string')
                    && typeof v.at === 'number');
                if (versions.length > 0)
                    map.set(key, { current: value.current, versions });
            }
        }
        cache = map;
        return map;
    };
    const persist = async (map) => {
        const unit = await openUnit();
        // Each node's history is one record, keyed `sessionId:nodeId`, so a
        // loadAll round-trips every node of every session without nesting.
        for (const [key, history] of map) {
            await unit.putRecord('revisions', key, history);
        }
    };
    const historyOf = async (nodeId) => {
        const map = await load();
        return map.get(recordKey(sessionId, nodeId)) ?? EMPTY;
    };
    /** Append a snapshot when the node's lines differ from the latest one. */
    const snapshot = async (nodeId, lines) => {
        const map = await load();
        const key = recordKey(sessionId, nodeId);
        const existing = map.get(key) ?? EMPTY;
        const last = existing.versions.at(-1);
        // Content unchanged since the last snapshot: reuse it (idempotent).
        if (last !== undefined
            && last.lines.length === lines.length
            && last.lines.every((line, index) => line === lines[index])) {
            return last.revision;
        }
        const revision = (last?.revision ?? 0) + 1;
        const versions = [...existing.versions, { revision, lines: [...lines], at: Date.now() }];
        const next = new Map(map);
        next.set(key, { current: revision, versions });
        cache = next;
        await persist(next);
        return revision;
    };
    return {
        ensureRevision: (nodeId, lines) => snapshot(nodeId, lines),
        saveRevision: (nodeId, lines) => snapshot(nodeId, lines),
        history: async (nodeId) => {
            const history = await historyOf(nodeId);
            return {
                current: history.current,
                versions: history.versions.map(v => ({ revision: v.revision, lines: [...v.lines], at: v.at })),
            };
        },
        linesOf: async (nodeId, revision) => {
            const history = await historyOf(nodeId);
            const found = history.versions.find(v => v.revision === revision);
            return found === undefined ? undefined : [...found.lines];
        },
        clearNode: async (nodeId) => {
            const map = await load();
            const key = recordKey(sessionId, nodeId);
            if (!map.has(key))
                return;
            const next = new Map(map);
            next.delete(key);
            cache = next;
            await persist(next);
        },
    };
}
//# sourceMappingURL=versions.js.map