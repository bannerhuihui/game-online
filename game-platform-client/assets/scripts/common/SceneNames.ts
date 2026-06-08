/** 场景名 — 与 assets/scenes/*.scene 文件名一致（不含扩展名） */

export const SceneNames = {
    Bootstrap: 'Bootstrap',
    Login: 'LoginScene',
    Lobby: 'LobbyScene',
    User: 'UserScene',
    Rank: 'RankScene',
    Merge: 'MergeGameScene',
} as const;

export type SceneName = typeof SceneNames[keyof typeof SceneNames];
