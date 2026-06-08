import { Env } from '../config/env';
import { LoginResult, UserDetailVO } from '../types';
import { IHttpClient } from '../network/IHttpClient';
import { StorageService } from '../storage/StorageService';

declare const wx: WechatMiniprogram.Wx | undefined;

export class AuthService {
    private cachedUser: UserDetailVO | null = null;

    constructor(
        private readonly http: IHttpClient,
        private readonly storage: StorageService,
    ) {}

    login(): Promise<LoginResult> {
        const cfg = Env.get();
        if (cfg.useMock || cfg.mockLogin) {
            return this.loginWithMockCode('mock');
        }
        return this.loginWithWxCode();
    }

    private loginWithWxCode(): Promise<LoginResult> {
        return new Promise((resolve, reject) => {
            if (typeof wx === 'undefined' || !wx) {
                reject(new Error('wx.login 不可用，请使用微信开发者工具'));
                return;
            }
            wx.login({
                success: async (res) => {
                    try {
                        const data = await this.http.request<LoginResult>({
                            method: 'POST',
                            url: '/user/login',
                            data: { code: res.code },
                            skipAuth: true,
                        });
                        this.storage.setToken(data.token);
                        this.cachedUser = null;
                        resolve(data);
                    } catch (e) {
                        reject(e);
                    }
                },
                fail: (err) => reject(new Error(err.errMsg || 'wx.login failed')),
            });
        });
    }

    async loginWithMockCode(code = 'mock'): Promise<LoginResult> {
        const data = await this.http.request<LoginResult>({
            method: 'POST',
            url: '/user/login',
            data: { code },
            skipAuth: true,
        });
        this.storage.setToken(data.token);
        this.cachedUser = null;
        return data;
    }

    async user(): Promise<UserDetailVO> {
        if (this.cachedUser) {
            return this.cachedUser;
        }
        const info = await this.http.request<UserDetailVO>({
            method: 'GET',
            url: '/user/info',
        });
        this.cachedUser = info;
        return info;
    }

    logout(): void {
        this.storage.clearToken();
        this.cachedUser = null;
    }

    isLoggedIn(): boolean {
        return !!this.storage.getToken();
    }
}
