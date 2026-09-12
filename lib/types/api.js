import { brandString } from '@deepseek-ai/dsh-brand';
import { SessionQueryError } from '@deepseek-ai/dsh-session-query';
import { createUserMessage } from '@deepseek-ai/dsh-llm';
import { MAX_ASK_BODY_BYTES, MAX_CANVAS_CONTEXT_CHARS, MAX_GRAPH_BODY_BYTES, } from "./constants.js";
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
/** One SSE data frame for an ask event. */
function sseFrame(event) {
    return `data: ${JSON.stringify(event)}\n\n`;
}
/** Canvas digest for the ask model call: full node contents, bounded. */
async function canvasContext(projection) {
    const { nodes } = await projection.graph();
    if (nodes.length === 0)
        return '(empty canvas)';
    const text = nodes
        .map(n => `## ${n.data.label || n.id} (${n.type})\n${n.data.lines.join('\n')}`)
        .join('\n\n');
    return text.length > MAX_CANVAS_CONTEXT_CHARS
        ? `${text.slice(0, MAX_CANVAS_CONTEXT_CHARS)}\n…(truncated)`
        : text;
}
/** Brand a validated inbound session id for the service boundary. */
function sessionIdOf(value) {
    return brandString(value);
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
        const parsed = {
            label: data.label,
            lines: [...data.lines],
            type: raw.type,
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
        edges.push({
            id: raw.id,
            source: raw.source,
            target: raw.target,
            ...(raw.label !== undefined ? { label: raw.label } : {}),
            ...(raw.animated !== undefined ? { animated: raw.animated } : {}),
        });
    }
    return { nodes, edges };
}
/** True when a folded node equals a wire target node (data includes `ai`). */
function sameNode(current, target) {
    return current.type === target.type
        && current.position.x === target.position.x
        && current.position.y === target.position.y
        && current.data.label === target.data.label
        && current.data.type === target.data.type
        && current.data.lines.length === target.data.lines.length
        && current.data.lines.every((line, index) => line === target.data.lines[index])
        && JSON.stringify(current.data.ai ?? null) === JSON.stringify(target.data.ai ?? null);
}
/** True when a folded edge equals a wire target edge. */
function sameEdge(current, target) {
    return current.source === target.source
        && current.target === target.target
        && (current.label ?? undefined) === (target.label ?? undefined)
        && (current.animated ?? undefined) === (target.animated ?? undefined);
}
/**
 * Register the `/mindgraph/*` routes on the web server.
 * @param ctx - host context; `ctx.mindgraph` must already be provided.
 */
export function applyMindGraphApi(ctx) {
    const service = ctx.mindgraph;
    /** In-flight ask streams keyed by the client stream id. */
    const asks = new Map();
    /** Default selection captured live from the settings-backed service. */
    let defaultSelection;
    ctx.inject(['agentDefaultModel'], (modelCtx) => {
        defaultSelection = modelCtx.agentDefaultModel.currentSelection();
    });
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
    const answer409 = (res) => {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'live session required for canvas writes' }));
        return undefined;
    };
    const answer400 = (res, error) => {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error }));
        return undefined;
    };
    const answer404 = (res, sessionId) => {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `session "${sessionId}" not found` }));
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
            const graph = await projection.graph().catch((error) => {
                if (error instanceof SessionQueryError && error.code === 'SESSION_QUERY_SESSION_NOT_FOUND') {
                    answer404(res, sessionId);
                    return undefined;
                }
                throw error;
            });
            if (graph === undefined)
                return;
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(graph));
            return;
        }
        if (req.method === 'POST') {
            // Writes append events, so only a live session can accept them. The
            // session existence check is deliberate: a stale canvas bound to a
            // reloaded identity gets told, not silently folded into a ghost.
            if (ctx.sessions.get(sessionId) === undefined) {
                answer409(res);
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
            for (const node of currentNodes.values()) {
                if (!targetNodes.has(node.id))
                    projection.removeNode(node.id);
            }
            // Re-fold after node deletes: cascade removals drop touching edges, so
            // the leftover-edge pass must not emit redundant deletes for them.
            const afterNodes = await projection.graph();
            for (const edge of afterNodes.edges) {
                if (!targetEdges.has(edge.id))
                    projection.removeNode(edge.id);
            }
            for (const node of target.nodes) {
                const current = currentNodes.get(node.id);
                if (current === undefined || !sameNode(current, node)) {
                    projection.addNode({ id: node.id, type: node.type, position: node.position, data: node.data });
                }
            }
            for (const edge of target.edges) {
                const current = currentEdges.get(edge.id);
                if (current === undefined || !sameEdge(current, edge)) {
                    projection.addEdge({
                        id: edge.id,
                        source: edge.source,
                        target: edge.target,
                        ...(edge.label !== undefined ? { label: edge.label } : {}),
                        ...(edge.animated !== undefined ? { animated: edge.animated } : {}),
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
    const askRoute = async (req, res) => {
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
        if (typeof request.question !== 'string' || request.question.trim() === '') {
            answer400(res, 'question is required');
            return;
        }
        const sessionId = typeof request.sessionId === 'string' && request.sessionId.length > 0
            ? sessionIdOf(request.sessionId)
            : undefined;
        if (sessionId === undefined) {
            answer400(res, 'sessionId is required');
            return;
        }
        for (const key of ['from', 'provider', 'model', 'streamId']) {
            const value = request[key];
            if (value !== undefined && typeof value !== 'string') {
                answer400(res, `${key} must be a string`);
                return;
            }
        }
        // Only a live session can accept the answer appends; bind once up front.
        if (ctx.sessions.get(sessionId) === undefined) {
            answer409(res);
            return;
        }
        const projection = service.session(sessionId);
        const provider = request.provider ?? defaultSelection?.provider;
        const model = request.model ?? defaultSelection?.model;
        const reasoningEffort = request.provider === undefined && request.model === undefined
            ? defaultSelection?.reasoningEffort
            : undefined;
        if (provider === undefined || model === undefined) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'no model configured for ask; set the agent default model' }));
            return;
        }
        const providedStreamId = request.streamId;
        const streamId = providedStreamId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const controller = new AbortController();
        asks.set(streamId, controller);
        const streamState = { closed: false };
        // Node emits 'close' on the request as soon as its body is consumed, so
        // the client-gone signal is the response closing before it finished.
        res.on('close', () => {
            streamState.closed = true;
            if (!res.writableEnded)
                controller.abort();
        });
        const emit = (event) => {
            if (!streamState.closed && !res.writableEnded && !res.destroyed)
                res.write(sseFrame(event));
        };
        res.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        });
        emit({ type: 'step', step: { label: 'thinking', status: 'running' } });
        const question = request.question;
        const from = request.from;
        const anchor = from !== undefined
            ? (await projection.graph()).nodes.find(node => node.id === from)
            : undefined;
        const userText = anchor !== undefined
            ? `${question}\n\n(Asked from canvas node "${anchor.data.label || anchor.id}":\n${anchor.data.lines.join('\n')}\n)`
            : question;
        let answer = '';
        try {
            let finish;
            const stream = ctx.llm.stream({
                provider,
                model,
                ...(reasoningEffort !== undefined ? { reasoningEffort } : {}),
                system: [
                    'You are the MindGraph canvas assistant. The user curates a knowledge-graph canvas',
                    'and asks questions about it. Answer concisely in the user\'s language, grounded in',
                    'the canvas content below when relevant.',
                    '',
                    '# Canvas content',
                    '',
                    await canvasContext(projection),
                ].join('\n'),
                messages: [createUserMessage({ content: [{ type: 'text', text: userText }], source: { kind: 'user' } })],
                signal: controller.signal,
            });
            for await (const chunk of stream) {
                if (chunk.type === 'text-delta') {
                    answer += chunk.text;
                    emit({ type: 'text', text: chunk.text });
                }
                else if (chunk.type === 'finish') {
                    finish = chunk;
                }
                // block/reasoning/usage chunks carry no user-facing answer text.
            }
            if (finish === undefined || finish.reason.kind === 'stop') {
                const node = projection.addNode({
                    type: 'ai-response',
                    position: anchor !== undefined
                        ? { x: anchor.position.x + 280, y: anchor.position.y }
                        : { x: 120, y: 120 },
                    data: { label: question, lines: [answer], ai: { question, steps: [] }, type: 'ai-response' },
                });
                if (anchor !== undefined) {
                    projection.addEdge({ source: anchor.id, target: node.id, animated: true });
                }
                projection.recordAsk({
                    question,
                    ...(from !== undefined ? { from } : {}),
                    ...(providedStreamId !== undefined ? { streamId: providedStreamId } : {}),
                });
                emit({ type: 'node', node });
                emit({ type: 'done', text: answer });
            }
            else if (finish.reason.kind === 'aborted') {
                emit({ type: 'done', text: answer });
            }
            else if (finish.reason.kind === 'error') {
                emit({ type: 'error', message: finish.reason.failure.message });
            }
            else {
                emit({ type: 'error', message: `ask ended with ${finish.reason.kind}` });
            }
        }
        catch (error) {
            emit({ type: 'error', message: error instanceof Error ? error.message : String(error) });
        }
        finally {
            asks.delete(streamId);
            if (!streamState.closed && !res.writableEnded)
                res.end();
        }
    };
    const abortRoute = async (req, res) => {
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
        let body;
        try {
            body = JSON.parse(raw);
        }
        catch {
            answer400(res, 'invalid JSON body');
            return;
        }
        const controller = typeof body.streamId === 'string' ? asks.get(body.streamId) : undefined;
        if (controller === undefined) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'unknown streamId' }));
            return;
        }
        controller.abort();
        res.writeHead(204);
        res.end();
    };
    const disposers = [];
    ctx.inject(['webServer'], (webCtx) => {
        disposers.push(webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/graph', handler: (req, res) => { void graphRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/ask', handler: (req, res) => { void askRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }), webCtx.webServer.register({ kind: 'exact', path: '/mindgraph/abort', handler: (req, res) => { void abortRoute(req, res).catch((error) => { answer500(res, error instanceof Error ? error.message : String(error)); }); } }));
    });
    ctx.effect(() => () => {
        for (const disposer of disposers.splice(0))
            disposer();
        for (const controller of asks.values())
            controller.abort();
    }, 'mindgraph: host API routes');
}
//# sourceMappingURL=api.js.map