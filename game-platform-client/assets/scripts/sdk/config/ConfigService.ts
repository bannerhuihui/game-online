import { ConfigItem } from '../types';
import { IHttpClient } from '../network/IHttpClient';

export class ConfigService {
    constructor(private readonly http: IHttpClient) {}

    /** GET /config/get — 返回 value 字符串 */
    async get(key: string): Promise<string> {
        const data = await this.http.request<ConfigItem>({
            method: 'GET',
            url: `/config/get?key=${encodeURIComponent(key)}`,
        });
        return data.value;
    }

    async batchGet(keys: string[]): Promise<Record<string, string>> {
        const entries = await Promise.all(
            keys.map(async (key) => [key, await this.get(key)] as const),
        );
        return Object.fromEntries(entries);
    }

    /** GET /config/list */
    list(): Promise<ConfigItem[]> {
        return this.http.request<ConfigItem[]>({
            method: 'GET',
            url: '/config/list',
        });
    }
}
