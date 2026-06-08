import {
    _decorator, Component, EventTouch, Input, Label, Node,
    UITransform, Vec3, input,
} from 'cc';
import { Platform } from '../../sdk/Platform';
import { ApiError } from '../../sdk/network/ApiError';
import { GAME_CODE_MERGE } from '../../common/constants';
import { SceneRouter } from '../../common/SceneRouter';
import { UiBuilder, UiFont } from '../../common/UiBuilder';

const { ccclass } = _decorator;

const FRUIT_EMOJI = ['🍒', '🍓', '🍊', '🍋', '🍎', '🍐', '🍑', '🍍', '🍉', '🍈'];
const MERGE_RADIUS = 55;
const FALL_SPEED = 180;
const MAX_LEVEL = FRUIT_EMOJI.length;

interface FruitNode {
    node: Node;
    label: Label;
    level: number;
    vy: number;
}

/** Merge 模板 — 点击投放、下落、同等级碰撞合成、结束上传成绩 */
@ccclass('MergeGameCtrl')
export class MergeGameCtrl extends Component {
    private playArea!: Node;
    private scoreLabel!: Label;
    private hintLabel!: Label;
    private fruits: FruitNode[] = [];
    private score = 0;
    private ended = false;

    onLoad() {
        Platform.ensureInit();
        const root = UiBuilder.ensureRoot(this.node);

        UiBuilder.createLabel(root, 'Title', '水果合成', 0, 320, UiFont.title);
        this.scoreLabel = UiBuilder.createLabel(root, 'Score', '得分 0', -380, 320, UiFont.body);
        this.hintLabel = UiBuilder.createLabel(root, 'Hint', '点击上方区域投放水果', 0, -300, UiFont.hint);

        UiBuilder.createButton(root, 'BtnEnd', '结束并上传', 380, 320, 260, 72, () => {
            void this.endGame();
        });
        UiBuilder.createButton(root, 'BtnBack', '返回大厅', 380, 240, 260, 72, () => {
            SceneRouter.backToLobby();
        });

        this.playArea = new Node('PlayArea');
        root.addChild(this.playArea);
        this.playArea.setPosition(new Vec3(0, 0, 0));
        const areaTr = this.playArea.addComponent(UITransform);
        areaTr.setContentSize(900, 500);

        input.on(Input.EventType.TOUCH_END, this.onTouch, this);
    }

    onDestroy() {
        input.off(Input.EventType.TOUCH_END, this.onTouch, this);
    }

    update(dt: number) {
        if (this.ended) {
            return;
        }
        for (const f of this.fruits) {
            const p = f.node.position;
            f.node.setPosition(p.x, p.y - f.vy * dt, 0);
            const halfH = 250;
            if (f.node.position.y < -halfH + 30) {
                f.node.setPosition(f.node.position.x, -halfH + 30, 0);
                f.vy = 0;
            }
        }
        this.tryMerge();
    }

    private onTouch(event: EventTouch) {
        if (this.ended) {
            return;
        }
        const ui = this.playArea.getComponent(UITransform)!;
        const loc = event.getUILocation();
        const world = new Vec3(loc.x, loc.y, 0);
        const local = ui.convertToNodeSpaceAR(world);
        if (Math.abs(local.x) > 450 || local.y > 250 || local.y < -250) {
            return;
        }
        this.spawnFruit(local.x, 220, 1);
    }

    private spawnFruit(x: number, y: number, level: number) {
        const node = new Node(`Fruit_${level}`);
        this.playArea.addChild(node);
        node.setPosition(x, y, 0);
        const tr = node.addComponent(UITransform);
        const size = 56 + level * 12;
        tr.setContentSize(size, size);
        const label = node.addComponent(Label);
        label.string = FRUIT_EMOJI[level - 1] ?? '?';
        label.fontSize = size;
        label.lineHeight = size;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        this.fruits.push({ node, label, level, vy: FALL_SPEED });
    }

    private tryMerge() {
        const merged = new Set<number>();
        for (let i = 0; i < this.fruits.length; i++) {
            if (merged.has(i)) continue;
            for (let j = i + 1; j < this.fruits.length; j++) {
                if (merged.has(j)) continue;
                const a = this.fruits[i];
                const b = this.fruits[j];
                if (a.level !== b.level) continue;
                const dx = a.node.position.x - b.node.position.x;
                const dy = a.node.position.y - b.node.position.y;
                if (dx * dx + dy * dy > MERGE_RADIUS * MERGE_RADIUS) continue;

                const nx = (a.node.position.x + b.node.position.x) / 2;
                const ny = (a.node.position.y + b.node.position.y) / 2;
                const newLevel = a.level + 1;
                merged.add(i);
                merged.add(j);
                a.node.destroy();
                b.node.destroy();
                this.score += newLevel * 10;
                this.scoreLabel.string = `得分 ${this.score}`;
                if (newLevel <= MAX_LEVEL) {
                    this.spawnFruit(nx, ny, newLevel);
                    const last = this.fruits[this.fruits.length - 1];
                    last.vy = 0;
                }
                break;
            }
        }
        if (merged.size > 0) {
            this.fruits = this.fruits.filter((_, idx) => !merged.has(idx));
        }
    }

    private async endGame() {
        if (this.ended) {
            return;
        }
        this.ended = true;
        this.hintLabel.string = '上传成绩中...';
        try {
            await Platform.rank.submit(GAME_CODE_MERGE, this.score);
            await Platform.game.save(GAME_CODE_MERGE, {
                level: this.fruits.reduce((m, f) => Math.max(m, f.level), 0),
                score: this.score,
            });
            this.hintLabel.string = `已上传！得分 ${this.score}`;
            await this.delay(800);
            SceneRouter.goto('RankScene');
        } catch (e) {
            const msg = e instanceof ApiError ? e.message : String(e);
            this.hintLabel.string = `上传失败: ${msg}`;
            this.ended = false;
        }
    }

    private delay(ms: number): Promise<void> {
        return new Promise((r) => setTimeout(r, ms));
    }
}
