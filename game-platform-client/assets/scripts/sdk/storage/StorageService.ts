import { TOKEN_KEY } from '../../common/constants';

declare const wx: WechatMiniprogram.Wx | undefined;

export class StorageService {
    private readonly memory = new Map<string, unknown>();

    set(key: string, value: unknown): void {
        if (this.hasWx()) {
            wx!.setStorageSync(key, value);
            return;
        }
        this.memory.set(key, value);
    }

    get<T = unknown>(key: string, defaultValue?: T): T | undefined {
        if (this.hasWx()) {
            const val = wx!.getStorageSync(key);
            if (val === '' || val === undefined || val === null) {
                return defaultValue;
            }
            return val as T;
        }
        if (!this.memory.has(key)) {
            return defaultValue;
        }
        return this.memory.get(key) as T;
    }

    remove(key: string): void {
        if (this.hasWx()) {
            wx!.removeStorageSync(key);
            return;
        }
        this.memory.delete(key);
    }

    getToken(): string {
        return this.get<string>(TOKEN_KEY, '') || '';
    }

    setToken(token: string): void {
        this.set(TOKEN_KEY, token);
    }

    clearToken(): void {
        this.remove(TOKEN_KEY);
    }

    private hasWx(): boolean {
        return typeof wx !== 'undefined'
            && wx !== null
            && typeof wx.setStorageSync === 'function';
    }
}
