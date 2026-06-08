import { Camera, Color, Node, UITransform, view, Widget } from 'cc';
import { fillRect } from './UiRect';

/** 竖屏适配 — Stitch / 微信小游戏 portrait */
export const ScreenFit = {
    /** 设计分辨率：竖屏 */
    designW: 720,
    designH: 1280,
    safePad: 24,
    footerH: 112,
    headerH: 96,
} as const;

export function applyPortraitCanvas(canvas: Node, bgColor: Color): { w: number; h: number } {
    const tr = canvas.getComponent(UITransform)!;
    const w = tr.contentSize.width;
    const h = tr.contentSize.height;
    const portrait = h >= w;

    const cameraNode = canvas.getChildByName('Camera');
    const cam = cameraNode?.getComponent(Camera);
    if (cam) {
        cam.clearColor = bgColor;
    }

    if (portrait && (w !== ScreenFit.designW || h !== ScreenFit.designH)) {
        tr.setContentSize(ScreenFit.designW, ScreenFit.designH);
        canvas.setPosition(ScreenFit.designW / 2, ScreenFit.designH / 2, 0);
    }

    return {
        w: portrait ? ScreenFit.designW : w,
        h: portrait ? ScreenFit.designH : h,
    };
}

/** 四边贴齐父节点 */
export function stretch(node: Node, top = 0, bottom = 0, left = 0, right = 0): void {
    if (!node.getComponent(UITransform)) {
        node.addComponent(UITransform);
    }
    const w = node.getComponent(Widget) ?? node.addComponent(Widget);
    w.isAlignTop = w.isAlignBottom = w.isAlignLeft = w.isAlignRight = true;
    w.top = top;
    w.bottom = bottom;
    w.left = left;
    w.right = right;
    w.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;
}

export function fullScreenBg(parent: Node, color: Color, w: number, h: number): Node {
    const bg = new Node('Background');
    parent.addChild(bg);
    bg.setSiblingIndex(0);
    stretch(bg, 0, 0, 0, 0);
    fillRect(bg, w, h, color);
    return bg;
}

/** 可见设计区高度（扣除顶栏/底栏） */
export function bodyHeight(): number {
    return ScreenFit.designH - ScreenFit.headerH - ScreenFit.footerH;
}

export function visibleSize(): { width: number; height: number } {
    return view.getVisibleSize();
}
