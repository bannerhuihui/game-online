import { Color, Graphics, Node, UITransform } from 'cc';

/** 纯色矩形 */
export function fillRect(node: Node, width: number, height: number, color: Color): Graphics {
    const tr = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    tr.setContentSize(width, height);
    const g = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    g.clear();
    g.fillColor = color;
    g.rect(-width / 2, -height / 2, width, height);
    g.fill();
    return g;
}

/** 圆角矩形 — Stitch 卡片/胶囊 */
export function fillRoundRect(
    node: Node,
    width: number,
    height: number,
    radius: number,
    fill: Color,
    stroke?: Color,
    strokeWidth = 2,
): Graphics {
    const tr = node.getComponent(UITransform) ?? node.addComponent(UITransform);
    tr.setContentSize(width, height);
    const g = node.getComponent(Graphics) ?? node.addComponent(Graphics);
    g.clear();
    g.fillColor = fill;
    const r = Math.min(radius, width / 2, height / 2);
    g.roundRect(-width / 2, -height / 2, width, height, r);
    g.fill();
    if (stroke) {
        g.strokeColor = stroke;
        g.lineWidth = strokeWidth;
        g.stroke();
    }
    return g;
}

/** 底部 3D 按钮阴影条（Play 黄按钮） */
export function fillPlayButton(node: Node, width: number, height: number): void {
    fillRoundRect(node, width, height, height / 2, new Color(255, 215, 0, 255));
    const shadow = new Node('ShadowStrip');
    node.addChild(shadow);
    shadow.setPosition(0, -height / 2 + 2, 0);
    fillRoundRect(shadow, width - 4, 4, 2, new Color(166, 139, 0, 255));
}
