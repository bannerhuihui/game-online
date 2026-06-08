import { _decorator, Component, Label } from 'cc';
import { Platform } from '../sdk/Platform';
import { ApiError } from '../sdk/network/ApiError';
import { GAME_CODE_MERGE } from '../common/constants';
import { SceneRouter } from '../common/SceneRouter';
import { UiBuilder, UiFont } from '../common/UiBuilder';

const { ccclass } = _decorator;

@ccclass('RankSceneCtrl')
export class RankSceneCtrl extends Component {
    private rankLabel!: Label;

    onLoad() {
        Platform.ensureInit();
        const root = UiBuilder.ensureRoot(this.node);
        UiBuilder.createLabel(root, 'Title', '排行榜 · 水果合成', 0, 300, UiFont.title);
        this.rankLabel = UiBuilder.createLabel(root, 'RankList', '加载中...', 0, 20, UiFont.body, undefined, 1000, 400);
        UiBuilder.createButton(root, 'BtnBack', '返回大厅', 0, -260, 280, 72, () => {
            SceneRouter.backToLobby();
        });
        void this.loadRank();
    }

    private async loadRank() {
        try {
            const [top, mine] = await Promise.all([
                Platform.rank.top100(GAME_CODE_MERGE),
                Platform.rank.myRank(GAME_CODE_MERGE),
            ]);
            const lines: string[] = [
                `我的排名：#${mine.rank}  分数 ${mine.score}`,
                '',
                '--- TOP 10 ---',
            ];
            top.slice(0, 10).forEach((item) => {
                lines.push(`#${item.rank}  ${item.nickname}  ${item.score}`);
            });
            if (top.length > 10) {
                lines.push(`... 共 ${top.length} 人上榜`);
            }
            this.rankLabel.string = lines.join('\n');
        } catch (e) {
            const msg = e instanceof ApiError ? e.message : String(e);
            this.rankLabel.string = `加载失败\n${msg}`;
        }
    }
}
