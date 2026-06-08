import { Platform } from '../sdk/Platform';

const KEY = 'lobby_recent_games';
const MAX = 8;

/** 最近玩过 — 本地 storage，无后端接口 */
export class RecentGamesStorage {
    static add(gameCode: string): void {
        Platform.ensureInit();
        const list = this.list().filter((c) => c !== gameCode);
        list.unshift(gameCode);
        Platform.storage.set(KEY, list.slice(0, MAX));
    }

    static list(): string[] {
        Platform.ensureInit();
        return Platform.storage.get<string[]>(KEY) ?? [];
    }
}
