import {
    _decorator, Button, Color, Component, Graphics, Label, Layout,
    Mask, Node, ScrollView, Sprite, UITransform, Widget,
} from 'cc';
import { Platform } from '../sdk/Platform';
import { ApiError } from '../sdk/network/ApiError';
import { GameItem } from '../sdk/types';
import { AD_TYPE_REWARD_VIDEO, GAME_CODE_MERGE } from '../common/constants';
import { RemoteImageLoader } from '../common/RemoteImageLoader';
import { SceneRouter } from '../common/SceneRouter';
import { fillRect, fillRoundRect } from '../common/UiRect';
import { bodyHeight, applyPortraitCanvas, fullScreenBg, ScreenFit, stretch } from '../common/ScreenFit';
import { GameCardItem } from './GameCardItem';
import { GameIconItem } from './GameIconItem';
import {
    formatNumber, LobbyFont, LobbyRadius, LobbySpacing, LobbyTheme,
} from './LobbyTheme';
import { RecentGamesStorage } from './RecentGamesStorage';

const { ccclass } = _decorator;

/**
 * Stitch Vibrant Play 大厅 — 竖屏 720×1280 + doc/stitch/lobbypage.md
 */
@ccclass('LobbyPage')
export class LobbyPage extends Component {
    private _designW = ScreenFit.designW;
    private _designH = ScreenFit.designH;

    private _labNickname!: Label;
    private _labGold!: Label;
    private _labDiamond!: Label;
    private _spAvatar!: Sprite;
    private _labMarquee!: Label;
    private _marqueeWrap!: Node;
    private _quickContent!: Node;
    private _galleryContent!: Node;
    private _layerPopup!: Node;
    private _labPopup!: Label;
    private _layerTop!: Node;
    private _labLoading!: Label;

    private _games: GameItem[] = [];
    private _gameMap = new Map<string, GameItem>();

    onLoad() {
        Platform.ensureInit();
        this.node.getChildByName('UIRoot')?.destroy();
        const size = applyPortraitCanvas(this.node, LobbyTheme.background);
        this._designW = size.w;
        this._designH = size.h;
        this.buildPageTree();
        void this.refreshAll();
    }

    onDestroy() {
        this.unschedule(this.tickMarquee);
    }

    private buildPageTree() {
        fullScreenBg(this.node, LobbyTheme.background, this._designW, this._designH);
        this.buildHeader();
        this.buildFooterNav();
        this.buildScrollBody();
        this.buildFloatingActions();
        this._layerPopup = this.createOverlay('Layer_Popup');
        this._layerPopup.active = false;
        this.buildPopup(this._layerPopup);
        this._layerTop = this.createOverlay('Layer_Top');
        this._layerTop.active = false;
        this.buildTopLoading(this._layerTop);
    }

    private createOverlay(name: string): Node {
        const layer = new Node(name);
        this.node.addChild(layer);
        stretch(layer);
        return layer;
    }

    private buildHeader() {
        const header = new Node('Header');
        this.node.addChild(header);
        stretch(header, 0, this._designH - ScreenFit.headerH, 0, 0);

        const pad = LobbySpacing.screenPad;
        const userGroup = new Node('UserGroup');
        header.addChild(userGroup);
        userGroup.setPosition(-this._designW / 2 + pad + 130, 0, 0);
        userGroup.addComponent(UITransform).setContentSize(280, 80);

        const avatarWrap = new Node('SpAvatarWrap');
        userGroup.addChild(avatarWrap);
        avatarWrap.setPosition(-90, 0, 0);
        avatarWrap.addComponent(UITransform).setContentSize(72, 72);
        const ring = new Node('SpRing');
        avatarWrap.addChild(ring);
        fillRoundRect(ring, 72, 72, 36, LobbyTheme.surfaceVariant, LobbyTheme.primaryFixed, 3);
        const avatarNode = new Node('SpAvatar');
        avatarWrap.addChild(avatarNode);
        avatarNode.addComponent(UITransform).setContentSize(62, 62);
        this._spAvatar = avatarNode.addComponent(Sprite);
        this._spAvatar.color = LobbyTheme.surfaceDim;

        const nickNode = new Node('LabNickname');
        userGroup.addChild(nickNode);
        nickNode.setPosition(20, 0, 0);
        nickNode.addComponent(UITransform).setContentSize(200, 48);
        this._labNickname = nickNode.addComponent(Label);
        this._labNickname.fontSize = LobbyFont.headlineMd;
        this._labNickname.color = LobbyTheme.onSurface;
        this._labNickname.isBold = true;
        this._labNickname.horizontalAlign = Label.HorizontalAlign.LEFT;
        this._labNickname.overflow = Label.Overflow.CLAMP;

        const walletGroup = new Node('WalletGroup');
        header.addChild(walletGroup);
        walletGroup.setPosition(this._designW / 2 - pad - 150, 0, 0);
        walletGroup.addComponent(UITransform).setContentSize(300, 56);
        const wl = walletGroup.addComponent(Layout);
        wl.type = Layout.Type.HORIZONTAL;
        wl.spacingX = 10;
        this._labGold = this.createWalletChip(walletGroup, 'CoinItem', '●', () => void this.onCoinAddClick());
        this._labDiamond = this.createWalletChip(walletGroup, 'DiamondItem', '◆', () => {
            this.showPopup('钻石充值暂未开放');
        });
    }

    private buildScrollBody() {
        const body = new Node('Layer_Base');
        this.node.addChild(body);
        stretch(body, ScreenFit.headerH, ScreenFit.footerH, 0, 0);

        const scrollRoot = new Node('ScrollBody');
        body.addChild(scrollRoot);
        stretch(scrollRoot);
        const scroll = scrollRoot.addComponent(ScrollView);
        scroll.horizontal = false;
        scroll.vertical = true;
        scroll.inertia = true;
        scroll.elastic = true;

        const viewNode = new Node('view');
        scrollRoot.addChild(viewNode);
        stretch(viewNode);
        viewNode.addComponent(Mask);

        const content = new Node('Content');
        viewNode.addChild(content);
        const cTr = content.addComponent(UITransform);
        cTr.setContentSize(this._designW, bodyHeight());
        cTr.anchorY = 1;
        content.setPosition(0, bodyHeight() / 2, 0);
        const vLayout = content.addComponent(Layout);
        vLayout.type = Layout.Type.VERTICAL;
        vLayout.resizeMode = Layout.ResizeMode.CONTAINER;
        vLayout.spacingY = 20;
        vLayout.paddingTop = 12;
        vLayout.paddingBottom = 24;
        vLayout.paddingLeft = LobbySpacing.screenPad;
        vLayout.paddingRight = LobbySpacing.screenPad;
        scroll.content = content;

        this.buildBanner(content);
        this.buildQuickStart(content);
        this.buildFeaturedSection(content);
    }

    private buildBanner(parent: Node) {
        const banner = new Node('BannerArea');
        parent.addChild(banner);
        banner.addComponent(UITransform).setContentSize(this._designW - 48, 52);
        fillRoundRect(
            banner, this._designW - 48, 52, LobbyRadius.banner,
            new Color(255, 215, 0, 51),
            new Color(255, 215, 0, 76),
            1,
        );

        this._marqueeWrap = new Node('LabMarqueeWrap');
        banner.addChild(this._marqueeWrap);
        this._marqueeWrap.addComponent(UITransform).setContentSize(this._designW - 72, 40);
        this._marqueeWrap.addComponent(Mask);

        const labNode = new Node('LabBanner');
        this._marqueeWrap.addChild(labNode);
        labNode.addComponent(UITransform).setContentSize(1600, 40);
        this._labMarquee = labNode.addComponent(Label);
        this._labMarquee.fontSize = LobbyFont.labelLg;
        this._labMarquee.color = LobbyTheme.onPrimaryContainer;
        this._labMarquee.horizontalAlign = Label.HorizontalAlign.LEFT;
        labNode.setPosition((this._designW - 72) / 2, 0, 0);
    }

    private buildQuickStart(parent: Node) {
        const quick = new Node('QuickStart');
        parent.addChild(quick);
        quick.addComponent(UITransform).setContentSize(this._designW - 48, 200);

        const row = new Node('Header');
        quick.addChild(row);
        row.setPosition(0, 78, 0);
        row.addComponent(UITransform).setContentSize(this._designW - 48, 40);

        const title = new Node('Title');
        row.addChild(title);
        title.setPosition(-(this._designW - 48) / 2 + 120, 0, 0);
        title.addComponent(UITransform).setContentSize(280, 40);
        const tLab = title.addComponent(Label);
        tLab.string = '最近玩过';
        tLab.fontSize = LobbyFont.headlineLg;
        tLab.color = LobbyTheme.onSurface;
        tLab.isBold = true;
        tLab.horizontalAlign = Label.HorizontalAlign.LEFT;

        const btnMore = new Node('BtnMore');
        row.addChild(btnMore);
        btnMore.setPosition((this._designW - 48) / 2 - 70, 0, 0);
        btnMore.addComponent(UITransform).setContentSize(120, 40);
        const bm = new Node('Label');
        btnMore.addChild(bm);
        bm.addComponent(UITransform).setContentSize(120, 40);
        const bml = bm.addComponent(Label);
        bml.string = '查看全部';
        bml.fontSize = LobbyFont.labelLg;
        bml.color = LobbyTheme.primary;
        bml.isBold = true;
        btnMore.addComponent(Button);
        btnMore.on(Button.EventType.CLICK, () => {
            this.showPopup('请在下方精选游戏中浏览全部');
        }, this);

        const scrollNode = new Node('GameScroll');
        quick.addChild(scrollNode);
        scrollNode.setPosition(0, -20, 0);
        scrollNode.addComponent(UITransform).setContentSize(this._designW - 48, 140);
        const scroll = scrollNode.addComponent(ScrollView);
        scroll.horizontal = true;
        scroll.vertical = false;

        const viewN = new Node('view');
        scrollNode.addChild(viewN);
        viewN.addComponent(UITransform).setContentSize(this._designW - 48, 140);
        viewN.addComponent(Mask);

        this._quickContent = new Node('Content');
        viewN.addChild(this._quickContent);
        const cTr = this._quickContent.addComponent(UITransform);
        cTr.setContentSize(400, 140);
        cTr.anchorX = 0;
        this._quickContent.setPosition(-(this._designW - 48) / 2, 0, 0);
        const hl = this._quickContent.addComponent(Layout);
        hl.type = Layout.Type.HORIZONTAL;
        hl.spacingX = 16;
        scroll.content = this._quickContent;
    }

    private buildFeaturedSection(parent: Node) {
        const section = new Node('MainGallery');
        parent.addChild(section);
        section.addComponent(UITransform).setContentSize(this._designW - 48, 800);

        const title = new Node('Title');
        section.addChild(title);
        title.setPosition(-(this._designW - 48) / 2 + 140, 370, 0);
        title.addComponent(UITransform).setContentSize(300, 44);
        const tLab = title.addComponent(Label);
        tLab.string = '精选游戏';
        tLab.fontSize = LobbyFont.headlineLg;
        tLab.color = LobbyTheme.onSurface;
        tLab.isBold = true;
        tLab.horizontalAlign = Label.HorizontalAlign.LEFT;

        this._galleryContent = new Node('Content');
        section.addChild(this._galleryContent);
        this._galleryContent.setPosition(0, -30, 0);
        const gTr = this._galleryContent.addComponent(UITransform);
        gTr.setContentSize(this._designW - 48, 720);
        const grid = this._galleryContent.addComponent(Layout);
        grid.type = Layout.Type.GRID;
        grid.constraint = Layout.Constraint.FIXED_COL;
        grid.constraintNum = 2;
        grid.spacingX = 16;
        grid.spacingY = 16;
    }

    private buildFooterNav() {
        const footer = new Node('FooterNav');
        this.node.addChild(footer);
        stretch(footer, this._designH - ScreenFit.footerH, 0, 0, 0);

        const bg = new Node('SpFooterBg');
        footer.addChild(bg);
        bg.addComponent(UITransform).setContentSize(this._designW, ScreenFit.footerH);
        const g = bg.addComponent(Graphics);
        g.fillColor = LobbyTheme.surfaceContainerLowest;
        g.roundRect(-this._designW / 2, -ScreenFit.footerH / 2, this._designW, ScreenFit.footerH, 24);
        g.fill();

        const nav = new Node('NavContainer');
        footer.addChild(nav);
        nav.addComponent(UITransform).setContentSize(this._designW - 48, 88);
        const layout = nav.addComponent(Layout);
        layout.type = Layout.Type.HORIZONTAL;
        layout.spacingX = 16;

        this.createNavItem(nav, 'NavItem_Home', '🏠', '首页', true, () => void this.refreshAll());
        this.createNavItem(nav, 'NavItem_Task', '📋', '任务', false, () => void this.onTaskClick());
        this.createNavItem(nav, 'NavItem_Profile', '👤', '我的', false, () => SceneRouter.goto('UserScene'));
    }

    private buildFloatingActions() {
        const fabCol = new Node('NodeFabColumn');
        this.node.addChild(fabCol);
        const fw = fabCol.addComponent(Widget);
        fw.isAlignRight = fw.isAlignBottom = true;
        fw.right = LobbySpacing.screenPad;
        fw.bottom = ScreenFit.footerH + 16;
        fw.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;
        fabCol.addComponent(UITransform).setContentSize(100, 220);

        this.createFab(fabCol, 'BtnFabRank', '🏆', LobbyTheme.surfaceContainerLowest, () => {
            SceneRouter.goto('RankScene');
        }, 50);
        this.createFab(fabCol, 'BtnFabGift', '🎁', LobbyTheme.primaryContainer, () => {
            void this.onTaskClick();
        }, -50);
    }

    private createWalletChip(parent: Node, name: string, icon: string, onClick: () => void): Label {
        const item = new Node(name);
        parent.addChild(item);
        item.addComponent(UITransform).setContentSize(145, 48);
        fillRoundRect(
            item, 145, 48, 24,
            LobbyTheme.surfaceContainerLow,
            LobbyTheme.outlineVariant,
            1,
        );
        const iconNode = new Node('Icon');
        item.addChild(iconNode);
        iconNode.setPosition(-48, 0, 0);
        iconNode.addComponent(UITransform).setContentSize(28, 28);
        const iLab = iconNode.addComponent(Label);
        iLab.string = icon;
        iLab.fontSize = 24;
        iLab.color = LobbyTheme.primary;
        const valNode = new Node('LabValue');
        item.addChild(valNode);
        valNode.setPosition(8, 0, 0);
        valNode.addComponent(UITransform).setContentSize(80, 36);
        const lab = valNode.addComponent(Label);
        lab.fontSize = LobbyFont.labelLg;
        lab.color = LobbyTheme.onSurface;
        lab.isBold = true;
        lab.horizontalAlign = Label.HorizontalAlign.LEFT;
        item.addComponent(Button);
        item.on(Button.EventType.CLICK, onClick, this);
        return lab;
    }

    private createFab(parent: Node, name: string, icon: string, fill: Color, onClick: () => void, y: number) {
        const btn = new Node(name);
        parent.addChild(btn);
        btn.setPosition(0, y, 0);
        btn.addComponent(UITransform).setContentSize(96, 96);
        fillRoundRect(btn, 96, 96, 48, fill, LobbyTheme.surfaceVariant, 2);
        const labNode = new Node('Label');
        btn.addChild(labNode);
        labNode.addComponent(UITransform).setContentSize(96, 96);
        const lab = labNode.addComponent(Label);
        lab.string = icon;
        lab.fontSize = 40;
        lab.horizontalAlign = Label.HorizontalAlign.CENTER;
        lab.verticalAlign = Label.VerticalAlign.CENTER;
        btn.addComponent(Button);
        btn.on(Button.EventType.CLICK, onClick, this);
    }

    private createNavItem(
        parent: Node, name: string, icon: string, text: string,
        active: boolean, onClick: () => void,
    ): void {
        const item = new Node(name);
        parent.addChild(item);
        item.addComponent(UITransform).setContentSize(200, 80);
        if (active) {
            const bg = new Node('SpActive');
            item.addChild(bg);
            fillRoundRect(bg, 180, 72, LobbyRadius.nav, LobbyTheme.primaryContainer);
        }
        const col = new Node('Col');
        item.addChild(col);
        col.addComponent(UITransform).setContentSize(180, 72);
        const iconLab = new Node('Icon');
        col.addChild(iconLab);
        iconLab.setPosition(0, 12, 0);
        iconLab.addComponent(UITransform).setContentSize(40, 32);
        const iL = iconLab.addComponent(Label);
        iL.string = icon;
        iL.fontSize = 28;
        const textLab = new Node('Label');
        col.addChild(textLab);
        textLab.setPosition(0, -18, 0);
        textLab.addComponent(UITransform).setContentSize(180, 28);
        const tL = textLab.addComponent(Label);
        tL.string = text;
        tL.fontSize = LobbyFont.labelLg;
        tL.color = active ? LobbyTheme.onPrimaryContainer : LobbyTheme.secondary;
        tL.isBold = active;
        item.addComponent(Button);
        item.on(Button.EventType.CLICK, onClick, this);
    }

    private buildPopup(parent: Node) {
        const mask = new Node('SpMask');
        parent.addChild(mask);
        stretch(mask);
        const g = mask.addComponent(Graphics);
        g.fillColor = new Color(47, 53, 66, 140);
        g.rect(-this._designW, -this._designH, this._designW * 2, this._designH * 2);
        g.fill();
        mask.addComponent(Button);
        mask.on(Button.EventType.CLICK, () => { parent.active = false; }, this);

        const panel = new Node('NodePopupPanel');
        parent.addChild(panel);
        panel.addComponent(UITransform).setContentSize(600, 380);
        fillRoundRect(panel, 600, 380, LobbyRadius.card, LobbyTheme.surfaceContainerLowest, LobbyTheme.surfaceVariant);
        const labNode = new Node('LabPopup');
        panel.addChild(labNode);
        labNode.addComponent(UITransform).setContentSize(540, 260);
        this._labPopup = labNode.addComponent(Label);
        this._labPopup.fontSize = LobbyFont.bodyMd;
        this._labPopup.color = LobbyTheme.onSurface;
        this._labPopup.enableWrapText = true;
        this._labPopup.overflow = Label.Overflow.RESIZE_HEIGHT;
        const btnClose = new Node('BtnClose');
        panel.addChild(btnClose);
        btnClose.setPosition(0, -150, 0);
        btnClose.addComponent(UITransform).setContentSize(200, 52);
        fillRoundRect(btnClose, 200, 52, 26, LobbyTheme.primaryContainer);
        const bl = new Node('Label');
        btnClose.addChild(bl);
        bl.addComponent(UITransform).setContentSize(200, 52);
        const bLab = bl.addComponent(Label);
        bLab.string = '关闭';
        bLab.fontSize = LobbyFont.labelLg;
        bLab.color = LobbyTheme.onPrimaryContainer;
        bLab.isBold = true;
        btnClose.addComponent(Button);
        btnClose.on(Button.EventType.CLICK, () => { parent.active = false; }, this);
    }

    private buildTopLoading(parent: Node) {
        stretch(parent);
        const g = parent.addComponent(Graphics);
        g.fillColor = new Color(249, 249, 255, 200);
        g.rect(-this._designW, -this._designH, this._designW * 2, this._designH * 2);
        g.fill();
        const labNode = new Node('LabLoading');
        parent.addChild(labNode);
        labNode.addComponent(UITransform).setContentSize(400, 60);
        this._labLoading = labNode.addComponent(Label);
        this._labLoading.fontSize = LobbyFont.headlineMd;
        this._labLoading.color = LobbyTheme.onSurface;
    }

    private startMarquee(text: string) {
        this._labMarquee.string = `📢  ${text}`;
        this.unschedule(this.tickMarquee);
        const labNode = this._marqueeWrap.getChildByName('LabBanner')!;
        labNode.setPosition((this._designW - 72) / 2, 0, 0);
        this.schedule(this.tickMarquee, 0);
    }

    private tickMarquee() {
        const labNode = this._marqueeWrap.getChildByName('LabBanner')!;
        const p = labNode.position;
        let nx = p.x - 1.5;
        if (nx < -this._designW) {
            nx = (this._designW - 72) / 2;
        }
        labNode.setPosition(nx, p.y, p.z);
    }

    private setLoading(visible: boolean, text = '加载中...') {
        this._layerTop.active = visible;
        if (visible) {
            this._labLoading.string = text;
        }
    }

    private showPopup(text: string) {
        this._labPopup.string = text;
        this._layerPopup.active = true;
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
            this.onGoldUpdate(wallet.gold, wallet.diamond);
            this._labNickname.string = user.nickname;
            RemoteImageLoader.apply(this._spAvatar, user.avatar);
            const bannerText = activities.length
                ? `${activities[0].activityName} — 欢迎来到 PlayHub！`
                : '欢迎来到 PlayHub！新奖励已上线';
            this.startMarquee(bannerText);
            this.renderQuickStart();
            this.renderGallery();
        } catch (e) {
            const msg = e instanceof ApiError ? e.message : String(e);
            this.showPopup(`加载失败\n${msg}`);
        } finally {
            this.setLoading(false);
        }
    }

    private onGoldUpdate(gold: number, diamond: number) {
        this._labGold.string = formatNumber(gold);
        this._labDiamond.string = formatNumber(diamond);
    }

    private renderQuickStart() {
        this._quickContent.removeAllChildren();
        const games = RecentGamesStorage.list()
            .map((c) => this._gameMap.get(c))
            .filter((g): g is GameItem => !!g);
        if (!games.length) {
            const empty = new Node('LabEmpty');
            this._quickContent.addChild(empty);
            empty.addComponent(UITransform).setContentSize(360, 80);
            const lab = empty.addComponent(Label);
            lab.string = '暂无记录，去玩一局吧';
            lab.fontSize = LobbyFont.labelLg;
            lab.color = LobbyTheme.secondary;
            return;
        }
        games.forEach((g) => GameIconItem.create(this._quickContent, g, () => this.enterGame(g.gameCode)));
    }

    private renderGallery() {
        this._galleryContent.removeAllChildren();
        if (!this._games.length) {
            const empty = new Node('LabEmpty');
            this._galleryContent.addChild(empty);
            empty.addComponent(UITransform).setContentSize(400, 60);
            const lab = empty.addComponent(Label);
            lab.string = '暂无游戏';
            lab.fontSize = LobbyFont.bodyMd;
            return;
        }
        this._games.forEach((g) => {
            GameCardItem.create(this._galleryContent, g, () => this.enterGame(g.gameCode));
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
            this.onGoldUpdate(wallet.gold, wallet.diamond);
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
