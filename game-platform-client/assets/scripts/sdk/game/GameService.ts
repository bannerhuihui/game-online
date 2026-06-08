import { GameItem } from '../types';
import { IHttpClient } from '../network/IHttpClient';

export class GameService {
    constructor(private readonly http: IHttpClient) {}

    /** GET /game/list */
    list(): Promise<GameItem[]> {
        return this.http.request<GameItem[]>({
            method: 'GET',
            url: '/game/list',
        });
    }

    /** POST /game/save */
    save(gameCode: string, saveData: Record<string, unknown>): Promise<void> {
        return this.http.request<void>({
            method: 'POST',
            url: '/game/save',
            data: { gameCode, saveData },
        });
    }
}
