import { Env } from '../config/env';
import { AdInfo, AdRewardResult } from '../types';
import { IHttpClient } from '../network/IHttpClient';
import { AD_TYPE_REWARD_VIDEO } from '../../common/constants';

declare const wx: WechatMiniprogram.Wx | undefined;

/**
 * 广告模块 — OpenAPI: GET /ad/info, POST /ad/reward
 * V12 兼容: reward() 播放激励视频后调用后端发奖
 */
export class AdService {
    constructor(private readonly http?: IHttpClient) {}

    /** GET /ad/info */
    info(adType = AD_TYPE_REWARD_VIDEO): Promise<AdInfo> {
        this.ensureHttp();
        return this.http!.request<AdInfo>({
            method: 'GET',
            url: `/ad/info?adType=${encodeURIComponent(adType)}`,
        });
    }

    /** POST /ad/reward — 后端验证并发放奖励 */
    claimReward(adType = AD_TYPE_REWARD_VIDEO): Promise<AdRewardResult> {
        this.ensureHttp();
        return this.http!.request<AdRewardResult>({
            method: 'POST',
            url: '/ad/reward',
            data: { adType },
        });
    }

    /**
     * V12: 激励视频，完整观看返回 true
     * 真实后端模式下观看成功后调用 claimReward
     */
    async reward(adUnitId?: string, adType = AD_TYPE_REWARD_VIDEO): Promise<boolean> {
        const watched = await this.playRewardVideo(adUnitId);
        if (!watched) {
            return false;
        }
        if (!Env.get().useMock && this.http) {
            await this.claimReward(adType);
        }
        return true;
    }

    showBanner(): void {
        console.log('[AdService] showBanner — 待接入 Banner 组件');
    }

    hideBanner(): void {
        console.log('[AdService] hideBanner');
    }

    private async playRewardVideo(adUnitId?: string): Promise<boolean> {
        if (!adUnitId) {
            console.warn('[AdService] adUnitId not configured, mock return true');
            return true;
        }
        if (typeof wx === 'undefined' || !wx?.createRewardedVideoAd) {
            return true;
        }
        return new Promise((resolve) => {
            const ad = wx!.createRewardedVideoAd({ adUnitId });
            const onClose = (res: { isEnded: boolean }) => {
                ad.offClose(onClose);
                resolve(!!res.isEnded);
            };
            ad.onClose(onClose);
            ad.load()
                .then(() => ad.show())
                .catch(() => resolve(false));
        });
    }

    private ensureHttp(): void {
        if (!this.http) {
            throw new Error('AdService http not initialized');
        }
    }
}
