import {
    _decorator, Button, Component, Label, Node, Prefab, Sprite,
} from 'cc';
import { Platform } from '../sdk/Platform';
import { ApiError } from '../sdk/network/ApiError';
import { GameItem } from '../sdk/types';
import { AD_TYPE_REWARD_VIDEO, GAME_CODE_MERGE } from '../common/constants';
import { RemoteImageLoader } from '../common/RemoteImageLoader';
import { SceneRouter } from '../common/SceneRouter';
import { applyPortraitCanvas } from '../common/ScreenFit';
import { GameCardItem } from './GameCardItem';
import { GameIconItem } from './GameIconItem';
import { formatNumber, LobbyTheme } from './LobbyTheme';
import { RecentGamesStorage } from './RecentGamesStorage';

const { ccclass, property } = _decorator;

/**
 * 编辑器版大厅 — 在 Cocos 里搭好 UI 后挂本组件并绑定属性。
 * 详见 doc/stitch/LOBBY_SCENE_EDITOR_STEPS.md
 */
@ccclass('LobbyPageEditor')
export class LobbyPageEditor extends Component {
    @property(Label)
    labNickname: Label | null = null;

    @property(Sprite)
    spAvatar: Sprite | null = null;

    @property(Label)
    labGold: Label | null = null;

    @property(Label)
    labDiamond: Label | null = null;

    @property(Label)
    labBanner: Label | null = null;

    /** QuickStart / GameScroll / view / Content */
    @property(Node)
    quickContent: Node | null = null;

    /** MainGallery / GridContent（挂 Layout Grid 2列） */
    @property(Node)
    gridContent: Node | null = null;

    @property(Node)
    layerPopup: Node | null = null;

    @property(Label)
    labPopup: Label | null = null;

    @property(Node)
    layerTop: Node | null = null;

    @property(Label)
    labLoading: Label | null = null;

    @property(Button)
    btnCoin: Button | null = null;

    @property(Button)
    btnNavHome: Button | null = null;

    @property(Button)
    btnNavTask: Button | null = null;

    @property(Button)
    btnNavProfile: Button | null = null;

    @property(Button)
    btnFabRank: Button | null = null;

    @property(Button)
    btnFabGift: Button | null = null;

    @property(Button)
    btnPopupClose: Button | null = null;

    private _games: GameItem[] = [];
    private _gameMap = new Map<string, GameItem>();

    onLoad() {
        Platform.ensureInit();
        const canvas = this.node.name === 'Canvas' ? this.node : this.node.parent!;
        if (canvas) {
            applyPortraitCanvas(canvas, LobbyTheme.background);
        }
        if (this.layerPopup) {
            this.layerPopup.active = false;
        }
        if (this.layerTop) {
            this.layerTop.active = false;
        }
        this.bindButtons();
        void this.refreshAll();
    }

    private bindButtons() {
        this.btnCoin?.node.on(Button.EventType.CLICK, () => void this.onCoinAddClick(), this);
        this.btnNavHome?.node.on(Button.EventType.CLICK, () => void this.refreshAll(), this);
        this.btnNavTask?.node.on(Button.EventType.CLICK, () => void this.onTaskClick(), this);
        this.btnNavProfile?.node.on(Button.EventType.CLICK, () => SceneRouter.goto('UserScene'), this);
        this.btnFabRank?.node.on(Button.EventType.CLICK, () => SceneRouter.goto('RankScene'), this);
        this.btnFabGift?.node.on(Button.EventType.CLICK, () => void this.onTaskClick(), this);
        this.btnPopupClose?.node.on(Button.EventType.CLICK, () => {
            if (this.layerPopup) {
                this.layerPopup.active = false;
            }
        }, this);
    }

    private setLoading(visible: boolean, text = '加载中...') {
        if (this.layerTop) {
            this.layerTop.active = visible;
        }
        if (visible && this.labLoading) {
            this.labLoading.string = text;
        }
    }

    private showPopup(text: string) {
        if (this.labPopup) {
            this.labPopup.string = text;
        }
        if (this.layerPopup) {
            this.layerPopup.active = true;
        }
    }

    private async refreshAll() {
        this.setLoading(true);
        try {
            const [user, wallet, games, activities] = await Promise.all([
                Platform.auth.user(),
                Platform.wallet.info(),
                Platform.game.list(),
                Platform.activity.list().catch(() => []),
            ]);
            this._games = games;
            this._gameMap = new Map(games.map((g) => [g.gameCode, g]));
            if (this.labNickname) {
                this.labNickname.string = user.nickname;
            }
            if (this.spAvatar) {
                RemoteImageLoader.apply(this.spAvatar, user.avatar);
            }
            if (this.labGold) {
                this.labGold.string = formatNumber(wallet.gold);
            }
            if (this.labDiamond) {
                this.labDiamond.string = formatNumber(wallet.diamond);
            }
            if (this.labBanner) {
                this.labBanner.string = activities.length
                    ? `📢 ${activities[0].activityName} — 欢迎来到 PlayHub！`
                    : '📢 欢迎来到 PlayHub！';
            }
            this.renderQuickStart();
            this.renderGallery();
        } catch (e) {
            const msg = e instanceof ApiError ? e.message : String(e);
            this.showPopup(`加载失败\n${msg}`);
        } finally {
            this.setLoading(false);
        }
    }

    private renderQuickStart() {
        if (!this.quickContent) {
            return;
        }
        this.quickContent.removeAllChildren();
        const games = RecentGamesStorage.list()
            .map((c) => this._gameMap.get(c))
            .filter((g): g is GameItem => !!g);
        if (!games.length) {
            return;
        }
        games.forEach((g) => GameIconItem.create(this.quickContent!, g, () => this.enterGame(g.gameCode)));
    }

    private renderGallery() {
        if (!this.gridContent) {
            return;
        }
        this.gridContent.removeAllChildren();
        this._games.forEach((g) => {
            GameCardItem.create(this.gridContent!, g, () => this.enterGame(g.gameCode));
        });
    }

    private enterGame(gameCode: string) {
        RecentGamesStorage.add(gameCode);
        if (gameCode === GAME_CODE_MERGE) {
            SceneRouter.goto('MergeGameScene');
            return;
        }
        this.showPopup(`游戏 ${gameCode} 尚未接入`);
    }

    private async onCoinAddClick() {
        this.setLoading(true, '领取中...');
        try {
            const res = await Platform.ad.claimReward(AD_TYPE_REWARD_VIDEO);
            const wallet = await Platform.wallet.info();
            if (this.labGold) {
                this.labGold.string = formatNumber(wallet.gold);
            }
            if (this.labDiamond) {
                this.labDiamond.string = formatNumber(wallet.diamond);
            }
            this.showPopup(`+${res.rewardGold} 金币\n今日 ${res.todayCount}/${res.dailyLimit}`);
        } catch (e) {
            this.showPopup(`领取失败\n${e instanceof ApiError ? e.message : String(e)}`);
        } finally {
            this.setLoading(false);
        }
    }

    private async onTaskClick() {
        this.setLoading(true);
        try {
            const [activities, sign] = await Promise.all([
                Platform.activity.list(),
                Platform.activity.signInfo(),
            ]);
            let text = activities.map((a) => `· ${a.activityName}`).join('\n') || '暂无活动';
            text += `\n\n签到：${sign.signedToday ? '今日已签' : '今日未签'}`;
            text += `\n连续 ${sign.continuousDays} 天 · 奖励 ${sign.todayReward}`;
            this.showPopup(text);
        } catch (e) {
            this.showPopup(`加载失败\n${e instanceof ApiError ? e.message : String(e)}`);
        } finally {
            this.setLoading(false);
        }
    }
}
