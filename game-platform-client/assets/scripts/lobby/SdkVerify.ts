import { Env } from '../sdk/config/env';
import { Platform } from '../sdk/Platform';
import { AD_TYPE_REWARD_VIDEO, GAME_CODE_MERGE } from '../common/constants';

export interface VerifyResult {
    name: string;
    ok: boolean;
    detail?: string;
    error?: string;
}

type ProgressFn = (message: string) => void;

/** SDK 验证项对齐 OpenAPI: http://localhost:8080/v3/api-docs */
export class SdkVerify {
    static async run(onProgress?: ProgressFn): Promise<VerifyResult[]> {
        const results: VerifyResult[] = [];
        const progress = onProgress ?? (() => {});

        const run = async (name: string, fn: () => Promise<string | void>): Promise<void> => {
            progress(`验证: ${name}...`);
            try {
                const detail = await fn();
                results.push({ name, ok: true, detail: detail ?? undefined });
                console.log(`[SdkVerify] ✅ ${name}`, detail ?? '');
            } catch (e) {
                const error = e instanceof Error ? e.message : String(e);
                results.push({ name, ok: false, error });
                console.error(`[SdkVerify] ❌ ${name}`, e);
            }
        };

        const cfg = Env.get();
        progress(`SDK 验证开始 (env=${cfg.env}, useMock=${cfg.useMock}, mockLogin=${cfg.mockLogin})`);

        Platform.init();

        await run('Platform.init', async () => `v${Platform.version}`);
        await run('user.login', async () => {
            const login = await Platform.auth.login();
            if (!login.token || !login.userInfo?.nickname) {
                throw new Error('缺少 token 或 userInfo');
            }
            return login.userInfo.nickname;
        });
        await run('auth.isLoggedIn', async () => {
            if (!Platform.auth.isLoggedIn()) {
                throw new Error('登录后 isLoggedIn 应为 true');
            }
            return '已登录';
        });
        await run('user.info', async () => {
            const user = await Platform.auth.user();
            return `${user.nickname}, gold=${user.gold}`;
        });
        await run('wallet.info', async () => {
            const w = await Platform.wallet.info();
            return `gold=${w.gold}`;
        });
        await run('wallet.record', async () => {
            const page = await Platform.wallet.record(1, 5);
            return `total=${page.total}`;
        });
        await run('config.get', async () => {
            const v = await Platform.config.get('reward.video.gold');
            return `reward.video.gold=${v}`;
        });
        await run('config.list', async () => {
            const list = await Platform.config.list();
            return `${list.length} 项`;
        });
        await run('game.list', async () => {
            const games = await Platform.game.list();
            if (!games.length) {
                throw new Error('游戏列表为空');
            }
            return games[0].gameName;
        });
        await run('game.save', async () => {
            await Platform.game.save(GAME_CODE_MERGE, { level: 2, score: 100 });
            return 'ok';
        });
        await run('rank.submit', async () => {
            await Platform.rank.submit(GAME_CODE_MERGE, 8888);
            return 'score=8888';
        });
        await run('rank.top100', async () => {
            const list = await Platform.rank.top100(GAME_CODE_MERGE);
            return `#1 ${list[0].nickname}`;
        });
        await run('rank.myRank', async () => {
            const mine = await Platform.rank.myRank(GAME_CODE_MERGE);
            return `rank=${mine.rank}`;
        });
        await run('ad.info', async () => {
            const info = await Platform.ad.info(AD_TYPE_REWARD_VIDEO);
            return `rewardGold=${info.rewardGold}`;
        });
        await run('ad.claimReward', async () => {
            const res = await Platform.ad.claimReward(AD_TYPE_REWARD_VIDEO);
            return `+${res.rewardGold} gold`;
        });
        await run('activity.list', async () => {
            const list = await Platform.activity.list();
            return list[0]?.activityName ?? 'empty';
        });
        await run('activity.signInfo', async () => {
            const info = await Platform.activity.signInfo();
            return `todayReward=${info.todayReward}`;
        });
        await run('storage', async () => {
            Platform.storage.set('sdk_verify', 'ok');
            const v = Platform.storage.get<string>('sdk_verify');
            Platform.storage.remove('sdk_verify');
            if (v !== 'ok') {
                throw new Error('storage 读写失败');
            }
            return 'ok';
        });
        await run('event', async () => {
            let ok = false;
            const fn = () => { ok = true; };
            Platform.event.on('test', fn);
            Platform.event.emit('test');
            Platform.event.off('test', fn);
            if (!ok) {
                throw new Error('event 未触发');
            }
            return 'ok';
        });
        await run('Platform.request', async () => {
            const info = await Platform.request<{ gold: number }>('GET', '/wallet/info');
            return `gold=${info.gold}`;
        });

        const passed = results.filter((r) => r.ok).length;
        progress(`验证完成: ${passed}/${results.length} 通过`);
        return results;
    }

    static formatSummary(results: VerifyResult[]): string {
        const passed = results.filter((r) => r.ok).length;
        const failed = results.length - passed;
        const cfg = Env.get();
        let mode = 'Mock';
        if (!cfg.useMock && cfg.mockLogin) {
            mode = '真实后端·Mock登录';
        } else if (!cfg.useMock) {
            mode = '真实后端';
        }
        if (failed === 0) {
            return `SDK 验证通过 (${passed}/${results.length}) · ${mode}`;
        }
        const first = results.find((r) => !r.ok);
        return `SDK 验证失败 · ${first?.name}: ${first?.error}`;
    }
}
