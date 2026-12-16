import { brandString } from '@deepseek-ai/dsh-brand';
import { MAX_GRAPH_BODY_BYTES, MAX_ASK_BODY_BYTES } from "./constants.js";
import { askMindGraph } from "./graph-ask.js";
import { materializeConversation } from "./conversation.js";
/** Thrown when a request body exceeds its route's ceiling. */
class BodyTooLargeError extends Error {
}
/**
 * Read the whole request body, refusing bodies past `limit`.
 * @param req - the incoming request.
 * @param limit - maximum accepted body length in bytes.
 * @returns the raw UTF-8 body.
 */
function readBody(req, limit) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on('data', (chunk) => {
            size += chunk.length;
            if (size > limit) {
                // Pause instead of destroying: the socket must stay alive long
                // enough to answer 413.
                req.pause();
                reject(new BodyTooLargeError());
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => { resolve(Buffer.concat(chunks).toString('utf8')); });
        req.on('error', reject);
    });
}
/** Brand a validated inbound session id for the service boundary. */
function sessionIdOf(value) {
    return brandString(value);
}
/**
 * Validate an incoming ordered body flow. Malformed entries reject the whole
 * node (the wire edge stays strict), while an absent flow stays absent.
 * @param raw - the untrusted `data.flow` value.
 * @returns the normalized parts, or undefined when the shape is invalid.
 */
function parseFlow(raw) {
    if (raw === undefined)
        return undefined;
    if (!Array.isArray(raw))
        return undefined;
    const parts = [];
    for (const item of raw) {
        if (typeof item !== 'object' || item === null)
            return undefined;
        const part = item;
        if (part.kind === 'reasoning') {
            if (typeof part.text !== 'string')
                return undefined;
            parts.push({ kind: 'reasoning', text: part.text });
        }
        else if (part.kind === 'tool') {
            if (typeof part.name !== 'string' || typeof part.label !== 'string')
                return undefined;
            if (part.status !== 'running' && part.status !== 'done' && part.status !== 'error')
                return undefined;
            if (part.body !== undefined && typeof part.body !== 'string')
                return undefined;
            parts.push({
                kind: 'tool',
                name: part.name,
                label: part.label,
                status: part.status,
                ...(typeof part.body === 'string' ? { body: part.body } : {}),
            });
        }
        else if (part.kind === 'text') {
            if (typeof part.from !== 'number' || typeof part.to !== 'number')
                return undefined;
            if (!Number.isFinite(part.from) || !Number.isFinite(part.to))
                return undefined;
            parts.push({ kind: 'text', from: part.from, to: part.to });
        }
        else {
            return undefined;
        }
    }
    return parts;
}
/**
 * Validate the raw POST body into a graph target, or undefined when the body
 * is not well-formed. Strict enough to guard the projection's invariants
 * (ids, types, positions, and data are all shape-checked at the wire edge).
 */
function parseGraphTarget(request) {
    const rawNodes = request.nodes;
    const rawEdges = request.edges;
    if (rawNodes !== undefined && !Array.isArray(rawNodes))
        return undefined;
    if (rawEdges !== undefined && !Array.isArray(rawEdges))
        return undefined;
    const nodes = [];
    for (const item of (rawNodes ?? [])) {
        if (typeof item !== 'object' || item === null)
            return undefined;
        const raw = item;
        if (typeof raw.id !== 'string' || raw.id.length === 0)
            return undefined;
        if (raw.type !== 'text' && raw.type !== 'ai-response')
            return undefined;
        const position = raw.position;
        if (typeof position !== 'object' || position === null)
            return undefined;
        if (typeof position.x !== 'number' || typeof position.y !== 'number')
            return undefined;
        const data = raw.data;
        if (typeof data !== 'object' || data === null)
            return undefined;
        if (typeof data.label !== 'string' || data.type !== raw.type)
            return undefined;
        if (!Array.isArray(data.lines) || !data.lines.every(line => typeof line === 'string'))
            return undefined;
        if (data.ai !== undefined) {
            const ai = data.ai;
            if (typeof ai !== 'object' || ai === null)
                return undefined;
            if (typeof ai.question !== 'string')
                return undefined;
            if (!Array.isArray(ai.steps))
                return undefined;
            for (const step of ai.steps) {
                if (typeof step !== 'object' || step === null)
                    return undefined;
                const s = step;
                if (typeof s.label !== 'string' || typeof s.status !== 'string')
                    return undefined;
                if (s.tool !== undefined && typeof s.tool !== 'string')
                    return undefined;
            }
        }
        if (data.question !== undefined && typeof data.question !== 'string')
            return undefined;
        const flow = parseFlow(data.flow);
        if (data.flow !== undefined && flow === undefined)
            return undefined;
        const parsed = {
            label: data.label,
            lines: [...data.lines],
            type: raw.type,
            ...(data.width !== undefined && typeof data.width === 'number' && Number.isFinite(data.width)
                ? { width: data.width }
                : {}),
            ...(data.bgColor !== undefined && typeof data.bgColor === 'string' && data.bgColor.length > 0
                ? { bgColor: data.bgColor }
                : {}),
            ...(data.fontSize !== undefined && typeof data.fontSize === 'number' && Number.isFinite(data.fontSize)
                ? { fontSize: data.fontSize }
                : {}),
            ...(data.showThinking === false ? { showThinking: false } : {}),
            ...(data.readonly === true ? { readonly: true } : {}),
            ...(data.mainline === true ? { mainline: true } : {}),
            ...(data.question !== undefined && typeof data.question === 'string' && data.question.length > 0
                ? { question: data.question }
                : {}),
            ...(flow !== undefined ? { flow } : {}),
            ...(data.thinking !== undefined && Array.isArray(data.thinking)
                ? {
                    thinking: data.thinking.map((step) => {
                        if (typeof step !== 'object' || step === null)
                            return { label: '', status: 'info' };
                        const s = step;
                        return {
                            label: typeof s.label === 'string' ? s.label : '',
                            status: ((s.status === 'done' || s.status === 'error' || s.status === 'info' || s.status === 'running')
                                ? s.status
                                : 'info'),
                            ...(typeof s.tool === 'string' ? { tool: s.tool } : {}),
                        };
                    }),
                }
                : {}),
            ...(data.source !== undefined && typeof data.source === 'object' && data.source !== null
                ? {
                    source: {
                        sessionId: String(data.source.sessionId),
                        seq: Number(data.source.seq),
                        role: (data.source.role) === 'assistant' ? 'assistant' : 'user',
                    },
                }
                : {}),
        };
        if (data.ai !== undefined) {
            parsed.ai = {
                question: data.ai.question,
                steps: data.ai.steps.map((step) => {
                    const s = step;
                    return {
                        label: s.label,
                        status: s.status,
                        ...(s.tool !== undefined ? { tool: s.tool } : {}),
                    };
                }),
            };
        }
        nodes.push({ id: raw.id, type: raw.type, position: { x: position.x, y: position.y }, data: parsed });
    }
    const edges = [];
    for (const item of (rawEdges ?? [])) {
        if (typeof item !== 'object' || item === null)
            return undefined;
        const raw = item;
        if (typeof raw.id !== 'string' || raw.id.length === 0)
            return undefined;
        if (typeof raw.source !== 'string' || raw.source.length === 0)
            return undefined;
        if (typeof raw.target !== 'string' || raw.target.length === 0)
            return undefined;
        if (raw.label !== undefined && typeof raw.label !== 'string')
            return undefined;
        if (raw.animated !== undefined && typeof raw.animated !== 'boolean')
            return undefined;
        if (raw.sourceHandle !== undefined && typeof raw.sourceHandle !== 'string')
            return undefined;
        edges.push({
            id: raw.id,
            source: raw.source,
            target: raw.target,
            ...(raw.label !== undefined ? { label: raw.label } : {}),
            ...(raw.animated !== undefined ? { animated: raw.animated } : {}),
            ...(raw.sourceHandle !== undefined ? { sourceHandle: raw.sourceHandle } : {}),
        });
    }
    return { nodes, edges };
}
/** True when a folded node equals a wire target node (data includes `ai` + readonly markers). */
function sameNode(current, target) {
    return current.type === target.type
        && current.position.x === target.position.x
        && current.position.y === target.position.y
        && current.data.label === target.data.label
        && current.data.type === target.data.type
        && current.data.lines.length === target.data.lines.length
        && current.data.lines.every((line, index) => line === target.data.lines[index])
        && JSON.stringify(current.data.ai ?? null) === JSON.stringify(target.data.ai ?? null)
        && (current.data.readonly ?? undefined) === target.data.readonly
        && (current.data.mainline ?? undefined) === target.data.mainline
        && (current.data.width ?? undefined) === target.data.width
        && (current.data.bgColor ?? undefined) === target.data.bgColor
        && (current.data.fontSize ?? undefined) === target.data.fontSize
        && (current.data.showThinking ?? undefined) === target.data.showThinking
        && (current.data.question ?? undefined) === target.data.question
        && JSON.stringify(current.data.flow ?? null) === JSON.stringify(target.data.flow ?? null)
        && JSON.stringify(current.data.thinking ?? null) === JSON.stringify(target.data.thinking ?? null)
        && JSON.stringify(current.data.source ?? null) === JSON.stringify(target.data.source ?? null);
}
/** True when a folded edge equals a wire target edge. */
function sameEdge(current, target) {
    return current.source === target.source
        && current.target === target.target
        && (current.label ?? undefined) === (target.label ?? undefined)
        && (current.animated ?? undefined) === (target.animated ?? undefined)
        && (current.sourceHandle ?? undefined) === (target.sourceHandle ?? undefined);
}
/**
 * Register the `/mindgraph/*` routes on the web server.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 */
export function applyMindGraphApi(ctx) {
    const service = ctx.mindgraph;
    const answer405 = (res) => {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'method not allowed' }));
        return undefined;
    };
    const answer413 = (res) => {
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'request body too large' }));
        return undefined;
    };
    const answer400 = (res, error) => {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error }));
        return undefined;
    };
    const answer500 = (res, message) => {
        if (res.headersSent || res.writableEnded)
            return undefined;
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: message }));
        return undefined;
    };
    const graphRoute = async (req, res) => {
        const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '');
        if (sessionId.length === 0) {
            answer400(res, 'sessionId query parameter is required');
            return;
        }
        if (req.method === 'GET') {
            const projection = service.session(sessionId);
            const graph = await projection.graph();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(graph));
            return;
        }
        if (req.method === 'POST') {
            let raw;
            try {
                raw = await readBody(req, MAX_GRAPH_BODY_BYTES);
            }
            catch (error) {
                if (error instanceof BodyTooLargeError) {
                    answer413(res);
                    return;
                }
                throw error;
            }
            let request;
            try {
                request = JSON.parse(raw);
            }
            catch {
                answer400(res, 'invalid JSON body');
                return;
            }
            const target = parseGraphTarget(request);
            if (target === undefined) {
                answer400(res, 'invalid graph body: nodes and edges must be well-formed');
                return;
            }
            const projection = service.session(sessionId);
            // Diff the folded graph against the wire target: deleted first (nodes
            // cascade their edges, then leftover edges), then add or wholesale-replace
            // every node and edge that differs (node/put and edge/put are LWW).
            const current = await projection.graph();
            const targetNodes = new Map(target.nodes.map(node => [node.id, node]));
            const targetEdges = new Map(target.edges.map(edge => [edge.id, edge]));
            const currentNodes = new Map(current.nodes.map(node => [node.id, node]));
            const currentEdges = new Map(current.edges.map(edge => [edge.id, edge]));
            const targetNodeIds = new Set(targetNodes.keys());
            for (const node of currentNodes.values()) {
                if (!targetNodes.has(node.id))
                    await projection.removeNode(node.id);
            }
            // Re-fold after node deletes: cascade removals drop touching edges, so
            // the leftover-edge pass must not emit redundant deletes for them.
            const afterNodes = await projection.graph();
            // Self-heal zombie edges: the client sends a full graph target, so any
            // stored edge that is not in the target — or has a dangling endpoint
            // (e.g. a projected shell node that never reached the server) — is
            // stale and can be dropped deterministically. Exception: host-derived
            // `edge-ai-*` edges (ask citations) with still-live endpoints are kept
            // even while a streaming client save omits them — the client adopts
            // the same edge id at spawn, so the two converge instead of the host
            // edge being diffed away mid-run.
            for (const edge of afterNodes.edges) {
                const endpointsLive = targetNodeIds.has(edge.source) && targetNodeIds.has(edge.target);
                if (!targetEdges.has(edge.id)
                    && !(edge.id.startsWith('edge-ai-') && endpointsLive)
                    && !(edge.id.startsWith('conv-edge-') && endpointsLive)) {
                    await projection.removeNode(edge.id);
                }
            }
            for (const node of target.nodes) {
                const current = currentNodes.get(node.id);
                if (current === undefined || !sameNode(current, node)) {
                    await projection.addNode({ id: node.id, type: node.type, position: node.position, data: node.data });
                }
            }
            for (const edge of target.edges) {
                // A wire edge whose endpoints do not exist in the same document is
                // a zombie (deleted node, provisional shell, stale ref): drop it
                // instead of persisting a dangling edge.
                if (!targetNodeIds.has(edge.source) || !targetNodeIds.has(edge.target))
                    continue;
                const current = currentEdges.get(edge.id);
                if (current === undefined || !sameEdge(current, edge)) {
                    await projection.addEdge({
                        id: edge.id,
                        source: edge.source,
                        target: edge.target,
                        ...(edge.label !== undefined ? { label: edge.label } : {}),
                        ...(edge.animated !== undefined ? { animated: edge.animated } : {}),
                        ...(edge.sourceHandle !== undefined ? { sourceHandle: edge.sourceHandle } : {}),
                    });
                }
            }
            const graph = await projection.graph();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(graph));
            return;
        }
        answer405(res);
    };
    /** Materialize route: append new transcript messages to the canvas as
        read-only chain nodes. Incremental: nodes already on the board (keyed
        by `conv-{sessionId}-{seq}`) are left untouched — no reconciliation,
        no deletion — so repeated visits only ever add what is new. The user
        edits by cloning a node, never by mutating the materialized chain. */
    const materializeRoute = async (req, res) => {
        const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '');
        if (sessionId.length === 0) {
            answer400(res, 'sessionId query parameter is required');
            return;
        }
        if (req.method !== 'POST') {
            answer405(res);
            return;
        }
        const chain = await materializeConversation(ctx, sessionId);
        if (chain === null) {
            // No readable transcript: not an error, just nothing to add.
            const projection = service.session(sessionId);
            const graph = await projection.graph();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ...graph, added: 0 }));
            return;
        }
        const projection = service.session(sessionId);
        let current = await projection.graph();
        const chainIds = new Set(chain.nodes.map(node => node.id));
        let added = 0;
        // Snapshot presentation settings from transcript nodes being removed —
        // chiefly a pre-merge assistant card the user may have resized/colored.
        // A freshly created merged node (question+answer) inherits them so the
        // migration never resets the user's look.
        const removedAssistantPresentation = (() => {
            for (const node of current.nodes) {
                if (node.id.startsWith('conv-') && !chainIds.has(node.id)
                    && node.data.source?.role === 'assistant') {
                    const d = node.data;
                    return {
                        ...(d.width !== undefined ? { width: d.width } : {}),
                        ...(d.bgColor !== undefined ? { bgColor: d.bgColor } : {}),
                        ...(d.fontSize !== undefined ? { fontSize: d.fontSize } : {}),
                        ...(d.showThinking === false ? { showThinking: false } : {}),
                    };
                }
            }
            return undefined;
        })();
        // Reconcile: the materialized chain is authoritative for `conv-*` nodes.
        // Any transcript node no longer in the chain — chiefly a pre-merge
        // assistant node absorbed into its question — is dropped (removing it
        // cascades its touching edges). User clones (`clone-*`) and AI nodes are
        // never touched.
        for (const node of current.nodes) {
            if (node.id.startsWith('conv-') && !chainIds.has(node.id)) {
                await projection.removeNode(node.id);
            }
        }
        current = await projection.graph();
        const currentNodes = new Map(current.nodes.map(node => [node.id, node]));
        const currentEdges = new Map(current.edges.map(edge => [edge.id, edge]));
        // Upsert each chain node. Brand-new nodes land at the chain position;
        // existing ones (same id — a merged pair takes the question's seq) keep
        // the user's presentation (width/colors/font/showThinking) and position,
        // while the read-only content/label/thinking refresh to the chain value
        // (the question header now prefixes the answer). Skip nodes whose
        // content and timeline are already current so a routine materialize
        // never rewrites an untouched card.
        for (const node of chain.nodes) {
            const existing = currentNodes.get(node.id);
            if (existing === undefined) {
                // A merged pair inherits the removed assistant card's presentation.
                const inherit = node.data.source?.role === 'assistant' && node.data.lines.length > 0
                    ? removedAssistantPresentation
                    : undefined;
                const data = inherit === undefined ? node.data : { ...node.data, ...inherit };
                await projection.addNode({ id: node.id, type: node.type, position: node.position, data });
                added += 1;
                continue;
            }
            const data = existing.data;
            const changed = data.lines.length !== node.data.lines.length
                || data.lines.some((line, index) => line !== node.data.lines[index])
                || (data.type ?? 'text') !== node.data.type
                || (data.question ?? undefined) !== (node.data.question ?? undefined)
                || JSON.stringify(data.flow ?? null) !== JSON.stringify(node.data.flow ?? null)
                || JSON.stringify(data.thinking ?? null) !== JSON.stringify(node.data.thinking ?? null);
            if (!changed)
                continue;
            await projection.updateNode(node.id, {
                ...node.data,
                // Preservation: keep the user's presentation tweaks (pure display,
                // never content — the chain owns content).
                ...(data.width !== undefined ? { width: data.width } : {}),
                ...(data.bgColor !== undefined ? { bgColor: data.bgColor } : {}),
                ...(data.fontSize !== undefined ? { fontSize: data.fontSize } : {}),
                ...(data.showThinking === false ? { showThinking: false } : {}),
                // A surviving node (the question card, same seq) that never had a
                // presentation field inherits it from the absorbed assistant card —
                // the migration must not reset the user's look.
                ...(data.width === undefined && removedAssistantPresentation?.width !== undefined
                    ? { width: removedAssistantPresentation.width } : {}),
                ...(data.bgColor === undefined && removedAssistantPresentation?.bgColor !== undefined
                    ? { bgColor: removedAssistantPresentation.bgColor } : {}),
                ...(data.fontSize === undefined && removedAssistantPresentation?.fontSize !== undefined
                    ? { fontSize: removedAssistantPresentation.fontSize } : {}),
                ...(data.showThinking !== false && removedAssistantPresentation?.showThinking === false
                    ? { showThinking: false } : {}),
            });
        }
        // Chain edges: add what is missing (a merged-away node cascades its
        // edges, so old chain edges land here too and get rebuilt).
        for (const edge of chain.edges) {
            // Connect only when both endpoints exist on the board: a partial
            // materialization must not grow a dangling edge.
            if (!chainIds.has(edge.source) || !chainIds.has(edge.target))
                continue;
            if (currentEdges.has(edge.id))
                continue;
            await projection.addEdge({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                ...(edge.sourceHandle !== undefined ? { sourceHandle: edge.sourceHandle } : {}),
            });
        }
        const graph = await projection.graph();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ...graph, added }));
    };
    /**
     * Ask route: POST one question (+ optional canvas references) to the
     * MindGraph canvas AI, streaming progress events as SSE and materializing
     * the answer as an `ai-response` node when finished.
     */
    const askRoute = async (req, res) => {
        const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '');
        if (sessionId.length === 0) {
            answer400(res, 'sessionId query parameter is required');
            return;
        }
        if (req.method !== 'POST') {
            answer405(res);
            return;
        }
        let raw;
        try {
            raw = await readBody(req, MAX_ASK_BODY_BYTES);
        }
        catch (error) {
            if (error instanceof BodyTooLargeError) {
                answer413(res);
                return;
            }
            throw error;
        }
        let request;
        try {
            request = JSON.parse(raw);
        }
        catch {
            answer400(res, 'invalid JSON body');
            return;
        }
        if (typeof request.question !== 'string' || request.question.trim().length === 0) {
            answer400(res, 'question must be a non-empty string');
            return;
        }
        if (request.prompt !== undefined && typeof request.prompt !== 'string') {
            answer400(res, 'prompt must be a string');
            return;
        }
        const references = [];
        if (request.references !== undefined) {
            if (!Array.isArray(request.references)) {
                answer400(res, 'references must be an array');
                return;
            }
            for (const item of request.references) {
                if (typeof item !== 'object' || item === null)
                    continue;
                const ref = item;
                if (typeof ref.nodeId !== 'string' || ref.nodeId.length === 0)
                    continue;
                const parsed = { nodeId: ref.nodeId };
                if (typeof ref.startLine === 'number')
                    parsed.startLine = ref.startLine;
                if (typeof ref.endLine === 'number')
                    parsed.endLine = ref.endLine;
                if (typeof ref.text === 'string')
                    parsed.text = ref.text;
                references.push(parsed);
            }
        }
        // SSE transport: headers first, then flush each event as a JSON line.
        res.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
        });
        res.flushHeaders();
        const controller = new AbortController();
        const onClose = () => { controller.abort(); };
        req.on('close', onClose);
        const send = (event) => {
            if (res.writableEnded || res.destroyed)
                return;
            res.write(`data: ${JSON.stringify(event)}\n\n`);
        };
        try {
            for await (const event of askMindGraph(ctx, sessionId, request.question, references, request.prompt ?? '', controller.signal)) {
                send(event);
                if (event.kind === 'done')
                    break;
            }
        }
        catch (error) {
            if (!controller.signal.aborted) {
                send({ kind: 'error', message: error instanceof Error ? error.message : String(error) });
            }
        }
        finally {
            req.removeListener('close', onClose);
            if (!res.writableEnded)
                res.end();
        }
    };
    const disposers = [];
    const revisionRoute = async (req, res) => {
        const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '');
        if (sessionId.length === 0) {
            answer400(res, 'sessionId query parameter is required');
            return;
        }
        const projection = ctx.mindgraphVersions?.session(sessionId);
        if (req.method === 'GET') {
            const nodeId = new URL(req.url ?? '/', 'http://localhost').searchParams.get('nodeId');
            if (nodeId === null || nodeId.length === 0) {
                answer400(res, 'nodeId query parameter is required');
                return;
            }
            const history = await projection?.history(nodeId);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(history ?? { current: 0, versions: [] }));
            return;
        }
        if (req.method !== 'POST') {
            answer405(res);
            return;
        }
        let raw;
        try {
            raw = await readBody(req, MAX_GRAPH_BODY_BYTES);
        }
        catch (error) {
            if (error instanceof BodyTooLargeError) {
                answer413(res);
                return;
            }
            throw error;
        }
        let request;
        try {
            request = JSON.parse(raw);
        }
        catch {
            answer400(res, 'invalid JSON body');
            return;
        }
        if (typeof request.nodeId !== 'string' || request.nodeId.length === 0) {
            answer400(res, 'nodeId must be a non-empty string');
            return;
        }
        if (projection === undefined) {
            answer500(res, 'mindgraph-versions service is not provided');
            return;
        }
        // Lazy snapshot on reference: the client sends the node's current lines
        // with the tag creation; unchanged content reuses the last revision.
        let revision;
        if (request.lines !== undefined) {
            if (!Array.isArray(request.lines) || !request.lines.every(line => typeof line === 'string')) {
                answer400(res, 'lines must be an array of strings');
                return;
            }
            revision = await projection.saveRevision(request.nodeId, request.lines);
        }
        else {
            revision = await projection.ensureRevision(request.nodeId, []);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ nodeId: request.nodeId, revision }));
    };
    const revisionLinesRoute = async (req, res) => {
        const sessionId = sessionIdOf(new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? '');
        if (sessionId.length === 0) {
            answer400(res, 'sessionId query parameter is required');
            return;
        }
        const nodeId = new URL(req.url ?? '/', 'http://localhost').searchParams.get('nodeId');
        const revision = Number(new URL(req.url ?? '/', 'http://localhost').searchParams.get('revision'));
        if (nodeId === null || nodeId.length === 0 || !Number.isInteger(revision) || revision < 1) {
            answer400(res, 'nodeId and revision query parameters are required');
            return;
        }
        const lines = await ctx.mindgraphVersions?.session(sessionId).linesOf(nodeId, revision);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(lines ?? null));
    };
    ctx.inject(['webServer'], (webCtx) => {
        disposers.push(webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/graph', handler: (req, res) => { void graphRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/materialize', handler: (req, res) => { void materializeRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/ask', handler: (req, res) => { void askRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/revision', handler: (req, res) => { void revisionRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/revision/lines', handler: (req, res) => { void revisionLinesRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }));
    });
    ctx.effect(() => () => {
        for (const disposer of disposers.splice(0))
            disposer();
    }, 'mindgraph: host API routes');
}
//# sourceMappingURL=api.js.map