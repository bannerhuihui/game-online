import {
    _decorator, Button, Color, Component, Label, Node, Sprite, UITransform,
} from 'cc';
import { GameItem } from '../sdk/types';
import { RemoteImageLoader } from '../common/RemoteImageLoader';
import { ScreenFit } from '../common/ScreenFit';
import { fillPlayButton, fillRoundRect } from '../common/UiRect';
import { gameTagFor, LobbyFont, LobbyRadius, LobbyTheme } from './LobbyTheme';

const { ccclass } = _decorator;

const CARD_W = Math.floor((ScreenFit.designW - 48 - 16) / 2);
const CARD_H = CARD_W + 72;
const THUMB = CARD_W - 16;

/** Featured Games 卡片 — doc/stitch/code.html */
@ccclass('GameCardItem')
export class GameCardItem extends Component {
    private _onPlay?: () => void;

    static create(parent: Node, game: GameItem, onPlay: () => void): GameCardItem {
        const node = new Node(`PfbGameCard_${game.gameCode}`);
        parent.addChild(node);
        node.addComponent(UITransform).setContentSize(CARD_W, CARD_H);
        const item = node.addComponent(GameCardItem);
        item.setup(game, onPlay);
        return item;
    }

    setup(game: GameItem, onPlay: () => void): void {
        this._onPlay = onPlay;

        fillRoundRect(
            this.node, CARD_W, CARD_H, LobbyRadius.card,
            LobbyTheme.surfaceContainerLowest,
            LobbyTheme.surfaceVariant,
        );

        const thumbWrap = new Node('SpIconWrap');
        this.node.addChild(thumbWrap);
        thumbWrap.setPosition(0, 24, 0);
        thumbWrap.addComponent(UITransform).setContentSize(THUMB, THUMB);
        fillRoundRect(thumbWrap, THUMB, THUMB, LobbyRadius.thumb, LobbyTheme.surfaceDim);

        const iconSpNode = new Node('SpIcon');
        thumbWrap.addChild(iconSpNode);
        iconSpNode.addComponent(UITransform).setContentSize(THUMB, THUMB);
        RemoteImageLoader.apply(iconSpNode.addComponent(Sprite), game.icon);

        const fallback = new Node('LabIconFallback');
        thumbWrap.addChild(fallback);
        fallback.addComponent(UITransform).setContentSize(THUMB, THUMB);
        const fbLab = fallback.addComponent(Label);
        fbLab.string = game.gameName.slice(0, 1);
        fbLab.fontSize = 64;
        fbLab.color = LobbyTheme.secondary;
        fbLab.horizontalAlign = Label.HorizontalAlign.CENTER;
        fbLab.verticalAlign = Label.VerticalAlign.CENTER;

        const tagNode = new Node('TagGroup');
        thumbWrap.addChild(tagNode);
        tagNode.setPosition(-THUMB / 2 + 52, THUMB / 2 - 20, 0);
        fillRoundRect(tagNode, 88, 28, 14, new Color(255, 255, 255, 235));
        const tagLabNode = new Node('LabTag');
        tagNode.addChild(tagLabNode);
        tagLabNode.addComponent(UITransform).setContentSize(80, 24);
        const tagLab = tagLabNode.addComponent(Label);
        tagLab.string = gameTagFor(game.gameCode);
        tagLab.fontSize = 20;
        tagLab.color = LobbyTheme.primary;
        tagLab.isBold = true;

        const footer = new Node('FooterRow');
        this.node.addChild(footer);
        footer.setPosition(0, -CARD_H / 2 + 36, 0);
        footer.addComponent(UITransform).setContentSize(CARD_W - 16, 48);

        const nameNode = new Node('LabName');
        footer.addChild(nameNode);
        nameNode.setPosition(-40, 0, 0);
        nameNode.addComponent(UITransform).setContentSize(CARD_W - 130, 40);
        const nameLab = nameNode.addComponent(Label);
        nameLab.string = game.gameName;
        nameLab.fontSize = LobbyFont.labelLg;
        nameLab.color = LobbyTheme.onSurface;
        nameLab.horizontalAlign = Label.HorizontalAlign.LEFT;
        nameLab.overflow = Label.Overflow.CLAMP;

        const btnNode = new Node('BtnPlay');
        footer.addChild(btnNode);
        btnNode.setPosition(CARD_W / 2 - 58, 0, 0);
        btnNode.addComponent(UITransform).setContentSize(88, 40);
        const btnBg = new Node('SpBtn');
        btnNode.addChild(btnBg);
        fillPlayButton(btnBg, 88, 36);
        const btnLabNode = new Node('Label');
        btnNode.addChild(btnLabNode);
        btnLabNode.addComponent(UITransform).setContentSize(88, 36);
        const btnLab = btnLabNode.addComponent(Label);
        btnLab.string = 'Play';
        btnLab.fontSize = LobbyFont.labelSm;
        btnLab.color = LobbyTheme.onPrimaryContainer;
        btnLab.isBold = true;
        btnLab.horizontalAlign = Label.HorizontalAlign.CENTER;
        btnLab.verticalAlign = Label.VerticalAlign.CENTER;
        btnNode.addComponent(Button);
        btnNode.on(Button.EventType.CLICK, this.onBtnPlayClick, this);
    }

    private onBtnPlayClick(): void {
        this._onPlay?.();
    }
}
