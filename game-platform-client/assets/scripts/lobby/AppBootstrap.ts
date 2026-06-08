import { _decorator, Component, Label } from 'cc';
import { SdkVerify } from './SdkVerify';

const { ccclass, property } = _decorator;

@ccclass('AppBootstrap')
export class AppBootstrap extends Component {
    @property(Label)
    statusLabel: Label | null = null;

    async onLoad() {
        this.setStatus('SDK 验证启动...');
        const results = await SdkVerify.run((msg) => this.setStatus(msg));
        this.setStatus(SdkVerify.formatSummary(results));
        console.table(results.map((r) => ({
            项目: r.name,
            结果: r.ok ? '✅' : '❌',
            详情: r.detail ?? r.error ?? '',
        })));
    }

    private setStatus(text: string): void {
        if (this.statusLabel) {
            this.statusLabel.string = text;
        }
        console.log('[AppBootstrap]', text);
    }
}
