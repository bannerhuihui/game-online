import { Env, EnvConfig } from './config/env';
import { AuthService } from './auth/AuthService';
import { WalletService } from './wallet/WalletService';
import { RankService } from './rank/RankService';
import { ConfigService } from './config/ConfigService';
import { GameService } from './game/GameService';
import { AdService } from './ad/AdService';
import { ActivityService } from './activity/ActivityService';
import { StorageService } from './storage/StorageService';
import { EventService } from './event/EventService';
import { HttpClient } from './network/HttpClient';
import { MockHttpClient } from './network/MockHttpClient';
import { IHttpClient } from './network/IHttpClient';
import { SDK_VERSION } from '../common/constants';

export class Platform {
    static readonly version = SDK_VERSION;

    static auth!: AuthService;
    static wallet!: WalletService;
    static rank!: RankService;
    static config!: ConfigService;
    static game!: GameService;
    static ad!: AdService;
    static activity!: ActivityService;
    static storage!: StorageService;
    static event!: EventService;

    private static inited = false;
    private static http!: IHttpClient;

    static init(config?: Partial<EnvConfig>): void {
        if (config) {
            Env.init(config);
        }

        Platform.storage = new StorageService();
        Platform.http = Env.get().useMock ? new MockHttpClient() : new HttpClient(Platform.storage);
        Platform.event = new EventService();
        Platform.auth = new AuthService(Platform.http, Platform.storage);
        Platform.wallet = new WalletService(Platform.http);
        Platform.rank = new RankService(Platform.http);
        Platform.config = new ConfigService(Platform.http);
        Platform.game = new GameService(Platform.http);
        Platform.ad = new AdService(Platform.http);
        Platform.activity = new ActivityService(Platform.http);

        Platform.inited = true;
        const cfg = Env.get();
        console.log(
            `[Platform] SDK v${SDK_VERSION} init, env=${cfg.env}, `
            + `useMock=${cfg.useMock}, mockLogin=${cfg.mockLogin}`,
        );
    }

    static ensureInit(): void {
        if (!Platform.inited) {
            Platform.init();
        }
    }

    static request<T>(method: string, url: string, data?: Record<string, unknown>): Promise<T> {
        Platform.ensureInit();
        return Platform.http.request<T>({ method: method as 'GET' | 'POST', url, data });
    }
}
