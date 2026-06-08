import { director } from 'cc';
import { SceneName } from './SceneNames';

/** 场景跳转 — 统一入口，避免散落 loadScene 字符串 */
export class SceneRouter {
    static goto(scene: SceneName): void {
        console.log(`[SceneRouter] → ${scene}`);
        director.loadScene(scene);
    }

    static backToLobby(): void {
        SceneRouter.goto('LobbyScene');
    }
}
