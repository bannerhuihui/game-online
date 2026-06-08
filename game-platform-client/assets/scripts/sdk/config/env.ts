/** 环境配置 — 详见 doc/V17 环境配置清单 */

export type EnvName = 'dev' | 'test' | 'prod';

export interface EnvConfig {
    env: EnvName;
    apiBase: string;
    /** true = MockHttpClient，可在 Creator 浏览器预览；false = 请求真实后端 */
    useMock: boolean;
    /**
     * dev 联调：useMock=false 时仍用 code:"mock" 登录真实后端。
     * 需后端 WECHAT_MOCK_ENABLED=true，且在微信开发者工具中运行。
     */
    mockLogin: boolean;
    appVersion: string;
}

const ENV_MAP: Record<EnvName, EnvConfig> = {
    dev: {
        env: 'dev',
        apiBase: 'http://127.0.0.1:8080/api',
        useMock: false,
        mockLogin: true,
        appVersion: '1.0.0',
    },
    test: {
        env: 'test',
        apiBase: 'https://test-api.example.com/api',
        useMock: false,
        mockLogin: false,
        appVersion: '1.0.0',
    },
    prod: {
        env: 'prod',
        apiBase: 'https://api.example.com/api',
        useMock: false,
        mockLogin: false,
        appVersion: '1.0.0',
    },
};

const ACTIVE_ENV: EnvName = 'dev';

let current: EnvConfig = { ...ENV_MAP[ACTIVE_ENV] };

export const Env = {
    get(): EnvConfig {
        return current;
    },

    init(partial?: Partial<EnvConfig>): void {
        current = { ...current, ...partial };
    },

    switchEnv(name: EnvName): void {
        current = { ...ENV_MAP[name] };
    },
};
