/** 类型定义对齐 OpenAPI: http://localhost:8080/v3/api-docs */

export interface ApiResponse<T> {
    code: number;
    msg: string;
    data: T;
}

export interface RequestOptions {
    method?: 'GET' | 'POST';
    url: string;
    data?: Record<string, unknown>;
    skipAuth?: boolean;
}

/** UserSimpleVO — 登录返回 */
export interface UserSimpleVO {
    id: number;
    nickname: string;
    avatar: string;
}

/** UserDetailVO — GET /user/info */
export interface UserDetailVO {
    id: number;
    nickname: string;
    avatar: string;
    gold: number;
    diamond: number;
    energy: number;
}

/** @deprecated 使用 UserDetailVO / UserSimpleVO */
export type UserInfo = UserDetailVO;

export interface LoginResult {
    token: string;
    userInfo: UserSimpleVO;
}

export interface WalletInfo {
    gold: number;
    diamond: number;
    energy: number;
}

export interface WalletRecord {
    id: number;
    bizType: string;
    amount: number;
    beforeAmount: number;
    afterAmount: number;
    remark: string;
    createTime: string;
}

export interface WalletRecordPage {
    total: number;
    records: WalletRecord[];
}

export interface RankItem {
    rank: number;
    userId: number;
    nickname: string;
    score: number;
}

export interface MyRank {
    rank: number;
    score: number;
}

export interface ConfigItem {
    key: string;
    value: string;
}

export interface GameItem {
    gameCode: string;
    gameName: string;
    icon: string;
}

export interface AdInfo {
    adType: string;
    rewardGold: number;
    todayCount: number;
    dailyLimit: number;
    remainCount: number;
}

export interface AdRewardResult {
    rewardGold: number;
    todayCount: number;
    dailyLimit: number;
    remainCount: number;
}

export interface ActivityItem {
    activityCode: string;
    activityName: string;
    startTime: string;
    endTime: string;
}

export interface SignInfo {
    activityCode: string;
    signedToday: boolean;
    continuousDays: number;
    todayReward: number;
    nextReward: number;
}

export interface SignResult {
    reward: number;
    continuousDays: number;
}
