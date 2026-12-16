/**
 * Materialize the session transcript into the canvas as a read-only node
 * chain. Idempotent on the host: nodes already on the board are left alone,
 * so calling this on every canvas activation never duplicates the transcript.
 * @param sessionId - the DSH session whose transcript to import.
 * @returns the graph after materialization (plus how many nodes were added).
 */
export async function materializeConversation(sessionId) {
    const res = await fetch(`/mindgraph/materialize?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'POST',
    });
    if (!res.ok)
        throw new Error(`Failed to materialize conversation: ${res.status}`);
    return res.json();
}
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
    const ai = node.data?.ai;
    let steps;
    if (node.data?.steps !== undefined) {
        steps = node.data.steps;
    }
    else if (ai != null && Array.isArray(ai.steps)) {
        // Recover UI steps from the persisted AIReportStep shape.
        steps = ai.steps.map(s => s.tool !== undefined
            ? (s.status === 'done' || s.status === 'error'
                ? { kind: 'tool_result', name: s.tool, ok: s.status === 'done', summary: s.label }
                : { kind: 'tool_call', name: s.tool, args: s.label })
            : { kind: 'thought', text: s.label });
    }
    return {
        ...node,
        data: {
            ...node.data,
            label: node.data.label,
            content: node.data.lines.join('\n'),
            type: node.type,
            ...(steps !== undefined ? { steps } : {}),
        },
    };
}
/**
 * Convert a UI node (content string) into a server node (lines[]).
 * `type` must be the *server* node type: ReactFlow node `type` is always the
 * registered node type ('text'), so the caller passes the AI-ness separately
 * (ai-response nodes carry `data.ai.question` — treat that as the source of
 * truth). UI `steps` (AskStep) are folded into `ai.steps` (AIReportStep).
 */
export function toServerNode(node) {
    const data = node.data;
    const isAI = data.type === 'ai-response' || data.ai?.question !== undefined;
    const uiSteps = data.steps;
    let ai = data.ai;
    if (isAI) {
        ai = ai ?? { question: '', steps: [] };
        // Fold the live UI timeline into the persisted report shape.
        if (Array.isArray(uiSteps) && uiSteps.length > 0) {
            ai = {
                ...ai,
                steps: uiSteps.map(s => s.kind === 'thought'
                    ? { label: s.text ?? '', status: 'info' }
                    : s.kind === 'tool_call'
                        ? { label: s.args ?? '', tool: s.name ?? '', status: 'running' }
                        : { label: s.summary ?? '', tool: s.name ?? '', status: s.ok ? 'done' : 'error' }),
            };
        }
    }
    return {
        ...node,
        data: {
            ...data,
            label: data.label,
            lines: (data.content ?? '').split('\n'),
            type: isAI ? 'ai-response' : 'text',
            ...(isAI ? { ai } : {}),
        },
    };
}
/** Persist a node snapshot (manual save or reference-time lazy capture).
      @param lines - current node lines; unchanged content reuses the last
      revision (idempotent).
      @returns the captured revision number. */
export async function saveNodeRevision(sessionId, nodeId, lines) {
    const res = await fetch(`/mindgraph/revision?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId, lines }),
    });
    if (!res.ok)
        throw new Error(`Failed to save revision: ${res.status}`);
    const body = await res.json();
    return body.revision ?? 0;
}
/** List one node's revision history (with content). */
export async function listNodeRevisions(sessionId, nodeId) {
    const res = await fetch(`/mindgraph/revision?sessionId=${encodeURIComponent(sessionId)}&nodeId=${encodeURIComponent(nodeId)}`);
    if (!res.ok)
        throw new Error(`Failed to list revisions: ${res.status}`);
    return res.json();
}
/**
 * Ask the MindGraph canvas AI, reading the `/mindgraph/ask` SSE stream.
 * @param sessionId - bound session.
 * @param question - raw ask text.
 * @param references - optional canvas references.
 * @param prompt - optional custom system prompt appended to the default.
 * @param signal - aborts the fetch (the host loop is cancelled too).
 * @returns an async iterable of host events.
 */
export async function* askMindGraph(sessionId, question, references = [], prompt = '', signal) {
    const res = await fetch(`/mindgraph/ask?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, references, ...(prompt.trim().length === 0 ? {} : { prompt }) }),
        ...(signal === undefined ? {} : { signal }),
    });
    if (!res.ok || res.body === null) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Failed to ask mindgraph: ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    try {
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            buffer += decoder.decode(value, { stream: true });
            // SSE frames are separated by a blank line; split on that boundary.
            let sep = buffer.indexOf('\n\n');
            while (sep >= 0) {
                const frame = buffer.slice(0, sep);
                buffer = buffer.slice(sep + 2);
                const dataLine = frame.split('\n').find(line => line.startsWith('data: '));
                if (dataLine) {
                    const event = JSON.parse(dataLine.slice('data: '.length));
                    yield event;
                    if (event.kind === 'done')
                        return;
                }
                sep = buffer.indexOf('\n\n');
            }
        }
    }
    finally {
        reader.releaseLock();
    }
}
//# sourceMappingURL=graph-api.js.map