/**
 * Canvas-view activation flag.
 *
 * The MindGraph root mounts only while its `conversation.view` entry is the
 * selected view (DefaultConversationViews renders one view at a time), so a
 * module-level mount flag is an exact "is the canvas tab frontmost" signal.
 * The composer takeover (AskComposerOverlay) reads it to decide whether to
 * intercept Enter / the send button: in the chat/轨迹/版本 tabs it stands
 * down and the host agent keeps the composer; on the canvas it routes the
 * draft to the canvas ask loop.
 */
let canvasViewActive = false;
/** Called on the canvas root's mount / unmount. */
export function setCanvasViewActive(value) {
    canvasViewActive = value;
}
/** Whether the MindGraph canvas view is currently the selected view. */
export function isCanvasViewActive() {
    return canvasViewActive;
}
//# sourceMappingURL=canvas-active.js.map