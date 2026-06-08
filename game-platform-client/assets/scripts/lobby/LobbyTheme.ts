import { Color } from 'cc';

/** Stitch Vibrant Play 设计令牌 — doc/stitch/DESIGN.md */
export const LobbyTheme = {
    background: hex('#f9f9ff'),
    onSurface: hex('#161c28'),
    onSurfaceVariant: hex('#4d4732'),
    primary: hex('#705d00'),
    primaryContainer: hex('#ffd700'),
    onPrimaryContainer: hex('#705e00'),
    primaryFixed: hex('#ffe16d'),
    secondary: hex('#4d6265'),
    surfaceContainerLow: hex('#f1f3ff'),
    surfaceContainerLowest: hex('#ffffff'),
    surfaceContainerHighest: hex('#dde2f3'),
    surfaceVariant: hex('#dde2f3'),
    surfaceDim: hex('#d4daeb'),
    outlineVariant: hex('#d0c6ab'),
    tertiary: hex('#006e1c'),
    shadow: new Color(47, 53, 66, 20),
} as const;

export const LobbyFont = {
    headlineLg: 40,
    headlineMd: 34,
    labelLg: 28,
    labelSm: 24,
    bodyMd: 30,
} as const;

export const LobbyRadius = {
    card: 24,
    thumb: 16,
    chip: 999,
    nav: 20,
    banner: 16,
} as const;

export const LobbySpacing = {
    screenPad: 40,
    section: 24,
    gutter: 16,
} as const;

function hex(value: string): Color {
    const h = value.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return new Color(r, g, b, 255);
}

/** 游戏卡片标签（后端无 tag 字段时的展示映射） */
export function gameTagFor(gameCode: string): string {
    const map: Record<string, string> = {
        merge: 'CASUAL',
    };
    return map[gameCode] ?? 'HOT';
}

export function formatNumber(n: number): string {
    return n.toLocaleString('en-US');
}
