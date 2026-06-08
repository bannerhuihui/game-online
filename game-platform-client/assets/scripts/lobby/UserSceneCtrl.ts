import { _decorator, Component, Label } from 'cc';
import { Platform } from '../sdk/Platform';
import { ApiError } from '../sdk/network/ApiError';
import { SceneRouter } from '../common/SceneRouter';
import { UiBuilder, UiFont } from '../common/UiBuilder';

const { ccclass } = _decorator;

@ccclass('UserSceneCtrl')
export class UserSceneCtrl extends Component {
    private infoLabel!: Label;

    onLoad() {
        Platform.ensureInit();
        const root = UiBuilder.ensureRoot(this.node);
        UiBuilder.createLabel(root, 'Title', '用户中心', 0, 300, UiFont.title);
        this.infoLabel = UiBuilder.createLabel(root, 'Info', '加载中...', 0, 60, UiFont.body, undefined, 900, 320);
        UiBuilder.createButton(root, 'BtnBack', '返回大厅', 0, -260, 280, 72, () => {
            SceneRouter.backToLobby();
        });
        void this.loadUser();
    }

    private async loadUser() {
        try {
            const user = await Platform.auth.user();
            this.infoLabel.string = [
                `昵称：${user.nickname}`,
                `ID：${user.id}`,
                `金币：${user.gold}`,
                `钻石：${user.diamond}`,
                `体力：${user.energy}`,
            ].join('\n');
        } catch (e) {
            const msg = e instanceof ApiError ? e.message : String(e);
            this.infoLabel.string = `加载失败\n${msg}`;
        }
    }
}
