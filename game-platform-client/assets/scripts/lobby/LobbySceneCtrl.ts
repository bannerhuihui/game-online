import { _decorator } from 'cc';
import { LobbyPageEditor } from './LobbyPageEditor';

const { ccclass } = _decorator;

/**
 * 大厅场景入口。
 * 请在编辑器中使用 LobbyPageEditor + 手动搭 UI（见 doc/stitch/LOBBY_SCENE_EDITOR_STEPS.md）。
 * 若仍挂旧版 LobbyPage，会走代码动态拼 UI（不推荐）。
 */
@ccclass('LobbySceneCtrl')
export class LobbySceneCtrl extends LobbyPageEditor {}
