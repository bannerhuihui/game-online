import { _decorator, Component, Label } from 'cc';
import { Platform } from '../sdk/Platform';
import { ApiError } from '../sdk/network/ApiError';
import { SceneRouter } from '../common/SceneRouter';
import { UiBuilder, UiFont } from '../common/UiBuilder';

const { ccclass } = _decorator;

@ccclass('LoginSceneCtrl')
export class LoginSceneCtrl extends Component {
    private statusLabel!: Label;

    onLoad() {
        const root = UiBuilder.ensureRoot(this.node);
        this.statusLabel = UiBuilder.createLabel(root, 'Status', '正在登录...', 0, 0, UiFont.title);
        Platform.init();
        void this.doLogin();
    }

    private async doLogin() {
        try {
            if (Platform.auth.isLoggedIn()) {
                this.setStatus('已登录，进入大厅...');
                SceneRouter.goto('LobbyScene');
                return;
            }
            this.setStatus('连接平台...');
            const result = await Platform.auth.login();
            this.setStatus(`欢迎，${result.userInfo.nickname}`);
            await this.delay(400);
            SceneRouter.goto('LobbyScene');
        } catch (e) {
            const msg = e instanceof ApiError
                ? `[${e.code}] ${e.message}`
                : (e instanceof Error ? e.message : String(e));
            this.setStatus(`登录失败\n${msg}`);
            console.error('[LoginSceneCtrl]', e);
        }
    }

    private setStatus(text: string): void {
        this.statusLabel.string = text;
        console.log('[LoginSceneCtrl]', text);
    }

    private delay(ms: number): Promise<void> {
        return new Promise((r) => setTimeout(r, ms));
    }
}
