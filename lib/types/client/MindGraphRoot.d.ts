import type { ConvViewProps } from '@deepseek-ai/dsh-client-ui-conversation/client';
import type { InjectFace, PropsLocale } from '@deepseek-ai/dsh-client-ui-slots';
import './reactflow.css';
import './styles.css';
import type { MindGraphViewInjected } from './index.ts';
export { type AskSession } from './graph-api.ts';
export declare function MindGraphRoot({ t, sessionId, }: ConvViewProps & PropsLocale<'mindgraph'> & InjectFace<MindGraphViewInjected>): import("react").JSX.Element;
//# sourceMappingURL=MindGraphRoot.d.ts.map