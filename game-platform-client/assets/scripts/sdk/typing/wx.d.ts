declare namespace WechatMiniprogram {
    interface Wx {
        login(options: {
            success?: (res: { code: string }) => void;
            fail?: (err: { errMsg: string }) => void;
        }): void;
        request(options: {
            url: string;
            method?: string;
            data?: unknown;
            header?: Record<string, string>;
            success?: (res: { data: unknown; statusCode?: number }) => void;
            fail?: (err: { errMsg: string }) => void;
        }): void;
        setStorageSync(key: string, value: unknown): void;
        getStorageSync(key: string): unknown;
        removeStorageSync(key: string): void;
        createRewardedVideoAd(options: { adUnitId: string }): RewardedVideoAd;
    }

    interface RewardedVideoAd {
        load(): Promise<void>;
        show(): Promise<void>;
        onClose(callback: (res: { isEnded: boolean }) => void): void;
        offClose(callback: (res: { isEnded: boolean }) => void): void;
    }
}

declare const wx: WechatMiniprogram.Wx | undefined;
