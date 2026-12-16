import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
interface Props {
    t: TranslateNS<'mindgraph'>;
    helpOpen: boolean;
    onCloseHelp: () => void;
    settingsOpen: boolean;
    onCloseSettings: () => void;
    defaultWidth: number;
    onChangeDefaultWidth: (w: number) => void;
    askPrompt: string;
    onChangeAskPrompt: (p: string) => void;
}
export declare function MindGraphModals({ t, helpOpen, onCloseHelp, settingsOpen, onCloseSettings, defaultWidth, onChangeDefaultWidth, askPrompt, onChangeAskPrompt, }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=Modals.d.ts.map