import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * AI ask panel: slides in when the user starts a query, streams SSE events
 * from the host, creates the ai-response node, and switches to the next
 * interaction.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { askAI } from "./graph-api.js";
export function MindGraphPanel({ t, session, onAsk, onResultNode }) {
    const [input, setInput] = useState('');
    const [text, setText] = useState('');
    const [thinking, setThinking] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState(null);
    const abortRef = useRef(null);
    const inputRef = useRef(null);
    // Focus the input when the panel opens idle.
    useEffect(() => {
        if (!session && !thinking)
            inputRef.current?.focus();
    }, [session, thinking]);
    // Handle a new session.
    useEffect(() => {
        if (!session)
            return;
        setText('');
        setDone(false);
        setError(null);
        setThinking(true);
        let cancelled = false;
        const run = async () => {
            try {
                const handle = await askAI(session.sessionId, session.question, undefined);
                abortRef.current = () => { void handle.abort(); };
                for await (const ev of handle.events) {
                    if (cancelled)
                        break;
                    if (ev.type === 'text') {
                        setText(prev => prev + ev.text);
                    }
                    else if (ev.type === 'node') {
                        const serverNode = ev.node;
                        // Use the server-created node (position + data) directly.
                        onResultNode({
                            id: serverNode.id,
                            type: 'text',
                            position: serverNode.position,
                            data: {
                                label: serverNode.data.label,
                                content: serverNode.data.lines.join('\n'),
                                type: 'ai-response',
                            },
                        });
                    }
                    else if (ev.type === 'error') {
                        setError(ev.message);
                        setThinking(false);
                    }
                    else if (ev.type === 'done') {
                        setDone(true);
                        setThinking(false);
                    }
                }
                if (!cancelled) {
                    setDone(true);
                    setThinking(false);
                }
            }
            catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : String(err));
                    setThinking(false);
                }
            }
        };
        void run();
        return () => {
            cancelled = true;
            abortRef.current?.();
        };
    }, [session, onResultNode]);
    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        if (!input.trim() || thinking)
            return;
        onAsk(input.trim());
        setInput('');
    }, [input, thinking, onAsk]);
    const handleStop = useCallback(() => {
        abortRef.current?.();
        setThinking(false);
        setDone(true);
    }, []);
    return (_jsxs("div", { className: "mg-panel", children: [thinking && (_jsxs("div", { className: "mg-panel-progress", children: [_jsx("span", { className: "mg-spinner" }), t('panel.thinking'), _jsx("button", { className: "mg-panel-stop", onClick: handleStop, children: t('panel.stop') })] })), error && _jsx("div", { className: "mg-panel-error", children: t('panel.error', { error }) }), text && (_jsxs("div", { className: "mg-panel-text", children: [_jsx("strong", { children: t('panel.answer') }), _jsx("p", { children: text })] })), done && (_jsx("div", { className: "mg-panel-done", children: t('panel.nodeCreated') })), _jsxs("form", { className: "mg-panel-input", onSubmit: handleSubmit, children: [_jsx("input", { ref: inputRef, type: "text", value: input, onChange: (e) => { setInput(e.target.value); }, placeholder: t('panel.inputPlaceholder'), disabled: thinking }), _jsx("button", { type: "submit", disabled: thinking || !input.trim(), children: t('panel.send') })] })] }));
}
//# sourceMappingURL=MindGraphPanel.js.map