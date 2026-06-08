import { RequestOptions } from '../types';

export interface IHttpClient {
    request<T>(options: RequestOptions): Promise<T>;
}
