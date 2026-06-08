import { MyRank, RankItem } from '../types';
import { IHttpClient } from '../network/IHttpClient';

export class RankService {
    constructor(private readonly http: IHttpClient) {}

    submit(gameCode: string, score: number): Promise<void> {
        return this.http.request<void>({
            method: 'POST',
            url: '/rank/submit',
            data: { gameCode, score },
        });
    }

    top100(gameCode: string): Promise<RankItem[]> {
        return this.http.request<RankItem[]>({
            method: 'GET',
            url: `/rank/top100?gameCode=${encodeURIComponent(gameCode)}`,
        });
    }

    myRank(gameCode: string): Promise<MyRank> {
        return this.http.request<MyRank>({
            method: 'GET',
            url: `/rank/myRank?gameCode=${encodeURIComponent(gameCode)}`,
        });
    }
}
