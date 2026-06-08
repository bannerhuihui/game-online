import { Env } from '../config/env';
import { ApiResponse, RequestOptions } from '../types';
import { ApiError } from './ApiError';
import { IHttpClient } from './IHttpClient';
import { StorageService } from '../storage/StorageService';

declare const wx: WechatMiniprogram.Wx | undefined;

export class HttpClient implements IHttpClient {
    constructor(private readonly storage?: StorageService) {}

    request<T>(options: RequestOptions): Promise<T> {
        const method = (options.method ?? 'GET').toUpperCase() as 'GET' | 'POST';
        const { url, data, skipAuth = false } = options;
        const base = Env.get().apiBase.replace(/\/$/, '');
        const path = url.startsWith('/') ? url : `/${url}`;
        const fullUrl = `${base}${path}`;

        const header: Record<string, string> = {
            'content-type': 'application/json',
            'X-App-Version': Env.get().appVersion,
        };

        if (!skipAuth) {
            const token = this.storage?.getToken()
                ?? (typeof wx !== 'undefined' && wx ? wx.getStorageSync('platform_token') as string : '');
            if (token) {
                header.Authorization = `Bearer ${token}`;
            }
        }

        // POST + application/json：传 object，由 wx.request 自动序列化（勿手动 stringify）
        const requestData = method === 'GET' ? undefined : data;

        return new Promise<T>((resolve, reject) => {
            if (typeof wx === 'undefined' || !wx) {
                reject(new ApiError(5000, 'wx.request 不可用，请使用微信开发者工具或开启 Mock'));
                return;
            }
            wx.request({
                url: fullUrl,
                method,
                data: requestData,
                header,
                success: (res) => {
                    const body = this.parseResponse<T>(res.data);
                    if (!body || typeof body.code !== 'number') {
                        console.error('[HttpClient] invalid response', {
                            url: fullUrl,
                            statusCode: res.statusCode,
                            raw: res.data,
                        });
                        reject(new ApiError(5000, 'invalid response'));
                        return;
                    }
                    if (body.code !== 0) {
                        console.error('[HttpClient] api error', { url: fullUrl, body });
                        reject(new ApiError(body.code, body.msg || 'request failed'));
                        return;
                    }
                    resolve(body.data);
                },
                fail: (err) => {
                    console.error('[HttpClient] network fail', { url: fullUrl, err });
                    reject(new ApiError(5000, err.errMsg || 'network error'));
                },
            });
        });
    }

    private parseResponse<T>(raw: unknown): ApiResponse<T> | null {
        if (raw == null) {
            return null;
        }
        if (typeof raw === 'string') {
            try {
                return JSON.parse(raw) as ApiResponse<T>;
            } catch {
                return null;
            }
        }
        return raw as ApiResponse<T>;
    }
}
