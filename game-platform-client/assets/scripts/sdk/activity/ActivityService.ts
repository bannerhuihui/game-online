import { ActivityItem, SignInfo, SignResult } from '../types';
import { IHttpClient } from '../network/IHttpClient';

export class ActivityService {
    constructor(private readonly http: IHttpClient) {}

    /** GET /activity/list */
    list(): Promise<ActivityItem[]> {
        return this.http.request<ActivityItem[]>({
            method: 'GET',
            url: '/activity/list',
        });
    }

    /** GET /activity/sign/info */
    signInfo(): Promise<SignInfo> {
        return this.http.request<SignInfo>({
            method: 'GET',
            url: '/activity/sign/info',
        });
    }

    /** POST /activity/sign */
    sign(): Promise<SignResult> {
        return this.http.request<SignResult>({
            method: 'POST',
            url: '/activity/sign',
        });
    }
}
