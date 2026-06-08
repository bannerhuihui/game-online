import {
    assetManager, ImageAsset, Sprite, SpriteFrame, Texture2D,
} from 'cc';

/** 远程图片加载 — 用于头像、游戏 icon（game.list 返回 URL） */
export class RemoteImageLoader {
    static apply(sprite: Sprite, url: string | undefined | null, onFail?: () => void): void {
        if (!url || !url.startsWith('http')) {
            onFail?.();
            return;
        }
        assetManager.loadRemote<ImageAsset>(url, { ext: '.png' }, (err, imageAsset) => {
            if (err || !imageAsset) {
                console.warn('[RemoteImageLoader]', url, err);
                onFail?.();
                return;
            }
            const texture = new Texture2D();
            texture.image = imageAsset;
            const frame = new SpriteFrame();
            frame.texture = texture;
            sprite.spriteFrame = frame;
        });
    }
}
