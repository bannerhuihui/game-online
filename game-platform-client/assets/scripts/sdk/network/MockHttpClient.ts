import { RankItem, RequestOptions } from '../types';
import { IHttpClient } from './IHttpClient';
import { AD_TYPE_REWARD_VIDEO, ACTIVITY_DAILY_SIGN } from '../../common/constants';

const mockUser = {
    id: 1001,
    nickname: '测试玩家',
    avatar: '',
    gold: 1000,
    diamond: 50,
    energy: 100,
};

const mockToken = 'mock_sa_token_dev';

const mockRank: RankItem[] = [
    { rank: 1, userId: 1001, nickname: '测试玩家', score: 9999 },
    { rank: 2, userId: 1002, nickname: '玩家B', score: 8888 },
    { rank: 3, userId: 1003, nickname: '玩家C', score: 7777 },
];

const mockConfig: Record<string, string> = {
    'reward.video.gold': '100',
    'reward.sign.gold': '50',
    'energy.max': '100',
    'game.merge.reward': '10',
};

export class MockHttpClient implements IHttpClient {
    request<T>(options: RequestOptions): Promise<T> {
        return new Promise((resolve) => {
            setTimeout(() => resolve(this.dispatch<T>(options)), 200);
        });
    }

    private dispatch<T>(options: RequestOptions): T {
        const { method = 'GET', url } = options;
        const path = url.split('?')[0];

        if (method === 'POST' && path === '/user/login') {
            return {
                token: mockToken,
                userInfo: {
                    id: mockUser.id,
                    nickname: mockUser.nickname,
                    avatar: mockUser.avatar,
                },
            } as T;
        }
        if (method === 'GET' && path === '/user/info') {
            return { ...mockUser } as T;
        }
        if (method === 'GET' && path === '/wallet/info') {
            return {
                gold: mockUser.gold,
                diamond: mockUser.diamond,
                energy: mockUser.energy,
            } as T;
        }
        if (method === 'GET' && path === '/wallet/record') {
            return { total: 0, records: [] } as T;
        }
        if (method === 'POST' && path === '/rank/submit') {
            return undefined as T;
        }
        if (method === 'GET' && path.startsWith('/rank/top100')) {
            return [...mockRank] as T;
        }
        if (method === 'GET' && path.startsWith('/rank/myRank')) {
            return { rank: 1, score: 9999 } as T;
        }
        if (method === 'GET' && path.startsWith('/config/get')) {
            const key = this.extractQuery(url, 'key') || '';
            return { key, value: mockConfig[key] ?? '' } as T;
        }
        if (method === 'GET' && path === '/config/list') {
            return Object.entries(mockConfig).map(([key, value]) => ({ key, value })) as T;
        }
        if (method === 'GET' && path === '/game/list') {
            return [{ gameCode: 'merge', gameName: '水果合成', icon: '' }] as T;
        }
        if (method === 'POST' && path === '/game/save') {
            return undefined as T;
        }
        if (method === 'GET' && path.startsWith('/ad/info')) {
            return {
                adType: AD_TYPE_REWARD_VIDEO,
                rewardGold: 100,
                todayCount: 0,
                dailyLimit: 10,
                remainCount: 10,
            } as T;
        }
        if (method === 'POST' && path === '/ad/reward') {
            return {
                rewardGold: 100,
                todayCount: 1,
                dailyLimit: 10,
                remainCount: 9,
            } as T;
        }
        if (method === 'GET' && path === '/activity/list') {
            return [{
                activityCode: ACTIVITY_DAILY_SIGN,
                activityName: '每日签到',
                startTime: '2020-01-01T00:00:00',
                endTime: '2099-12-31T23:59:59',
            }] as T;
        }
        if (method === 'GET' && path === '/activity/sign/info') {
            return {
                activityCode: ACTIVITY_DAILY_SIGN,
                signedToday: false,
                continuousDays: 1,
                todayReward: 50,
                nextReward: 80,
            } as T;
        }
        if (method === 'POST' && path === '/activity/sign') {
            return { reward: 50, continuousDays: 1 } as T;
        }

        console.warn('[MockHttpClient] unhandled:', method, url);
        return {} as T;
    }

    private extractQuery(url: string, key: string): string | null {
        const idx = url.indexOf('?');
        if (idx < 0) {
            return null;
        }
        return new URLSearchParams(url.slice(idx + 1)).get(key);
    }
}
