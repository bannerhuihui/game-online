import { Button, Color, Label, Node, Sprite, UITransform } from 'cc';
import { GameItem } from '../sdk/types';
import { RemoteImageLoader } from '../common/RemoteImageLoader';
import { fillRoundRect } from '../common/UiRect';
import { LobbyFont, LobbyRadius, LobbyTheme } from './LobbyTheme';

const ICON = 120;

/** QuickStart 横向图标项 — doc/stitch/code.html Recently Played */
export class GameIconItem {
    static create(parent: Node, game: GameItem, onClick: () => void): Node {
        const root = new Node(`GameIconItem_${game.gameCode}`);
        parent.addChild(root);
        root.addComponent(UITransform).setContentSize(ICON, ICON + 44);

        const iconWrap = new Node('SpIconWrap');
        root.addChild(iconWrap);
        iconWrap.setPosition(0, 22, 0);
        iconWrap.addComponent(UITransform).setContentSize(ICON, ICON);
        const bg = new Node('SpIcon');
        iconWrap.addChild(bg);
        fillRoundRect(bg, ICON, ICON, LobbyRadius.thumb, LobbyTheme.surfaceContainerHighest);

        const spNode = new Node('SpRemote');
        iconWrap.addChild(spNode);
        spNode.addComponent(UITransform).setContentSize(ICON, ICON);
        const sp = spNode.addComponent(Sprite);
        RemoteImageLoader.apply(sp, game.icon);

        const nameNode = new Node('LabName');
        root.addChild(nameNode);
        nameNode.setPosition(0, -ICON / 2 - 8, 0);
        nameNode.addComponent(UITransform).setContentSize(ICON + 20, 32);
        const nameLab = nameNode.addComponent(Label);
        nameLab.string = game.gameName;
        nameLab.fontSize = LobbyFont.labelSm;
        nameLab.color = LobbyTheme.onSurface;
        nameLab.overflow = Label.Overflow.CLAMP;
        nameLab.horizontalAlign = Label.HorizontalAlign.CENTER;

        iconWrap.addComponent(Button);
        iconWrap.on(Button.EventType.CLICK, onClick, root);
        return root;
    }
}
