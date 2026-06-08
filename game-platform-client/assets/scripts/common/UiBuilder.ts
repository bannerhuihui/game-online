import {
    Button, Color, Label, Node, UITransform, Vec3,
} from 'cc';

const DESIGN_W = 1280;
const DESIGN_H = 720;

/** 微信小游戏可读字号（设计分辨率 1280×720） */
export const UiFont = {
    title: 52,
    body: 42,
    button: 38,
    hint: 34,
} as const;

/** 程序化 UI 辅助 — 减少编辑器手工绑节点 */
export class UiBuilder {
    static ensureRoot(canvas: Node, name = 'UIRoot'): Node {
        let root = canvas.getChildByName(name);
        if (root) {
            return root;
        }
        root = new Node(name);
        canvas.addChild(root);
        const tr = root.addComponent(UITransform);
        tr.setContentSize(DESIGN_W, DESIGN_H);
        return root;
    }

    static createLabel(
        parent: Node,
        name: string,
        text: string,
        x: number,
        y: number,
        fontSize = UiFont.body,
        color = Color.WHITE,
        width = 1000,
        minHeight?: number,
    ): Label {
        const node = new Node(name);
        parent.addChild(node);
        node.setPosition(new Vec3(x, y, 0));
        const tr = node.addComponent(UITransform);
        tr.setContentSize(width, minHeight ?? fontSize + 16);
        const label = node.addComponent(Label);
        label.string = text;
        label.fontSize = fontSize;
        label.lineHeight = fontSize + 8;
        label.color = color;
        // 勿用 SHRINK，多行文字会被缩到看不清
        label.overflow = Label.Overflow.RESIZE_HEIGHT;
        label.enableWrapText = true;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        return label;
    }

    static createButton(
        parent: Node,
        name: string,
        text: string,
        x: number,
        y: number,
        width: number,
        height: number,
        onClick: () => void,
        fontSize = UiFont.button,
    ): Node {
        const node = new Node(name);
        parent.addChild(node);
        node.setPosition(new Vec3(x, y, 0));
        const tr = node.addComponent(UITransform);
        tr.setContentSize(width, height);

        const labelNode = new Node('Label');
        node.addChild(labelNode);
        const labelTr = labelNode.addComponent(UITransform);
        labelTr.setContentSize(width, height);
        const label = labelNode.addComponent(Label);
        label.string = text;
        label.fontSize = fontSize;
        label.lineHeight = fontSize + 6;
        label.color = Color.WHITE;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.overflow = Label.Overflow.CLAMP;

        node.addComponent(Button);
        node.on(Button.EventType.CLICK, onClick, node);
        return node;
    }
}
