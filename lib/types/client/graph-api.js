/** Fetch the full graph document (server `lines[]` converted to UI `content`). */
export async function fetchGraph(sessionId) {
    const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`);
    if (!res.ok)
        throw new Error(`Failed to load graph: ${res.status}`);
    const graph = await res.json();
    return {
        nodes: graph.nodes.map(n => ({
            ...n,
            data: {
                ...n.data,
                lines: n.data.lines,
            },
        })),
        edges: graph.edges,
    };
}
/**
 * Sync the canvas document to the host by appending the diff between the
 * folded graph and `nodes`/`edges` as projection events (PRD-mindgraph §5.3).
 * @param sessionId - the DSH session the canvas is bound to.
 * @param nodes - server-shaped nodes (`toServerNode` converts UI nodes).
 * @param edges - server-shaped edges.
 * @returns the authoritative folded graph after the append.
 */
export async function saveGraph(sessionId, nodes, edges) {
    const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
    });
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Failed to save graph: ${res.status}`);
    }
    return await res.json();
}
/** Convert a server node (lines[]) into a UI node (content string). */
export function toUiNode(node) {
    return {
        ...node,
        data: {
            ...node.data,
            label: node.data.label,
            content: node.data.lines.join('\n'),
            type: node.type,
        },
    };
}
/** Convert a UI node (content string) into a server node (lines[]). */
export function toServerNode(node) {
    return {
        ...node,
        data: {
            ...node.data,
            label: node.data.label,
            lines: (node.data.content ?? '').split('\n'),
            type: node.type,
        },
    };
}
/**
 * Ask the AI via the SSE endpoint. Returns an event source that yields parsed
 * AskEvents until the stream closes.
 * @param sessionId - the DSH session the question is asked in.
 * @param question - the user question.
 * @param from - optional anchor node id.
 * @param signal - optional abort signal for the fetch itself.
 */
export async function askAI(sessionId, question, from, signal) {
    const streamId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const res = await fetch('/mindgraph/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, question, from, streamId }),
        ...(signal ? { signal } : {}),
    });
    if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Ask failed: ${res.status}`);
    }
    // Parse the SSE stream from the response body.
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    async function* streamEvents() {
        let buffer = '';
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            buffer += decoder.decode(value, { stream: true });
            // SSE frames are separated by a blank line
            const frames = buffer.split('\n\n');
            buffer = frames.pop() ?? '';
            for (const frame of frames) {
                const event = parseFrame(frame);
                if (event)
                    yield event;
            }
        }
    }
    return {
        streamId,
        events: streamEvents(),
        abort: async () => {
            await fetch('/mindgraph/abort', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ streamId }),
            }).catch(() => { });
        },
    };
}
/** Parse one SSE frame into an AskEvent, or undefined for non-data frames. */
function parseFrame(frame) {
    let data = '';
    for (const line of frame.split('\n')) {
        if (line.startsWith('data:'))
            data += line.slice(5).trim();
    }
    if (!data)
        return undefined;
    try {
        const parsed = JSON.parse(data);
        // For 'delta' frames the SSE event name is a hint; the payload carries type.
        return parsed;
    }
    catch {
        return { type: 'text', text: data };
    }
}
//# sourceMappingURL=graph-api.js.map