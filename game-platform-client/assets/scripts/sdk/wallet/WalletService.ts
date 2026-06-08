import { WalletInfo, WalletRecordPage } from '../types';
import { IHttpClient } from '../network/IHttpClient';

export class WalletService {
    constructor(private readonly http: IHttpClient) {}

    info(): Promise<WalletInfo> {
        return this.http.request<WalletInfo>({
            method: 'GET',
            url: '/wallet/info',
        });
    }

    record(page = 1, pageSize = 20): Promise<WalletRecordPage> {
        return this.http.request<WalletRecordPage>({
            method: 'GET',
            url: `/wallet/record?page=${page}&pageSize=${pageSize}`,
        });
    }
}
