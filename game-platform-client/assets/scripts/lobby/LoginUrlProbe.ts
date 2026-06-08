/**
 * 独立 URL 探测 — 仅测网络，不经过 SDK。
 * 用法：Bootstrap 场景 Canvas 上暂时去掉 AppBootstrap，挂上本组件 + Label。
 * 构建后在微信开发者工具 Console 查看 [LoginUrlProbe] 日志。
 */
import { _decorator, Component, Label } from 'cc';

const { ccclass, property } = _decorator;

declare const wx: WechatMiniprogram.Wx | undefined;

interface ProbeResult {
    name: string;
    ok: boolean;
    url: string;
    dataType: string;
    dataPreview: string;
    statusCode?: number;
    raw?: unknown;
    code?: number;
    msg?: string;
    errMsg?: string;
}

const API_BASE = 'http://127.0.0.1:8080/api';
const API_BASE_LOCALHOST = 'http://localhost:8080/api';

@ccclass('LoginUrlProbe')
export class LoginUrlProbe extends Component {
    @property(Label)
    statusLabel: Label | null = null;

    async onLoad() {
        if (typeof wx === 'undefined' || !wx) {
            this.setStatus('❌ 非微信环境，请在微信开发者工具运行');
            return;
        }

        this.setStatus('URL 探测中...');
        const results: ProbeResult[] = [];

        results.push(await this.probeGet(
            '1-GET config (基线)',
            `${API_BASE}/config/get?key=reward.video.gold`,
        ));

        results.push(await this.probePost(
            '2-POST login object',
            `${API_BASE}/user/login`,
            { code: 'mock' },
        ));

        results.push(await this.probePost(
            '3-POST login JSON.stringify',
            `${API_BASE}/user/login`,
            JSON.stringify({ code: 'mock' }),
        ));

        results.push(await this.probePost(
            '4-POST login localhost',
            `${API_BASE_LOCALHOST}/user/login`,
            { code: 'mock' },
        ));

        results.push(await this.probePostNoContentType(
            '5-POST login 无 content-type',
            `${API_BASE}/user/login`,
            { code: 'mock' },
        ));

        const passed = results.filter((r) => r.ok).length;
        const summary = `探测 ${passed}/${results.length} 通过\n${results.map((r) => this.formatLine(r)).join('\n')}`;
        this.setStatus(summary);
        console.log('[LoginUrlProbe] ===== 完整结果 =====');
        console.table(results);
    }

    private formatLine(r: ProbeResult): string {
        const mark = r.ok ? '✅' : '❌';
        const detail = r.ok
            ? `code=${r.code}`
            : (r.errMsg ?? r.msg ?? `status=${r.statusCode}`);
        return `${mark} ${r.name}: ${detail}`;
    }

    private setStatus(text: string): void {
        if (this.statusLabel) {
            this.statusLabel.string = text;
        }
        console.log('[LoginUrlProbe]', text);
    }

    private probeGet(name: string, url: string): Promise<ProbeResult> {
        return new Promise((resolve) => {
            wx!.request({
                url,
                method: 'GET',
                header: { 'content-type': 'application/json' },
                success: (res) => {
                    const parsed = this.parseBody(res.data);
                    const result: ProbeResult = {
                        name,
                        ok: parsed?.code === 0,
                        url,
                        dataType: 'none',
                        dataPreview: '-',
                        statusCode: res.statusCode,
                        raw: res.data,
                        code: parsed?.code,
                        msg: parsed?.msg,
                    };
                    console.log('[LoginUrlProbe]', name, result);
                    resolve(result);
                },
                fail: (err) => {
                    const result: ProbeResult = {
                        name,
                        ok: false,
                        url,
                        dataType: 'none',
                        dataPreview: '-',
                        errMsg: err.errMsg,
                    };
                    console.error('[LoginUrlProbe]', name, result);
                    resolve(result);
                },
            });
        });
    }

    private probePost(name: string, url: string, data: object | string): Promise<ProbeResult> {
        const dataType = typeof data;
        const dataPreview = dataType === 'string'
            ? data.slice(0, 80)
            : JSON.stringify(data);

        return new Promise((resolve) => {
            wx!.request({
                url,
                method: 'POST',
                data,
                header: { 'content-type': 'application/json' },
                success: (res) => {
                    const parsed = this.parseBody(res.data);
                    const result: ProbeResult = {
                        name,
                        ok: parsed?.code === 0,
                        url,
                        dataType,
                        dataPreview,
                        statusCode: res.statusCode,
                        raw: res.data,
                        code: parsed?.code,
                        msg: parsed?.msg,
                    };
                    console.log('[LoginUrlProbe]', name, result);
                    resolve(result);
                },
                fail: (err) => {
                    const result: ProbeResult = {
                        name,
                        ok: false,
                        url,
                        dataType,
                        dataPreview,
                        errMsg: err.errMsg,
                    };
                    console.error('[LoginUrlProbe]', name, result);
                    resolve(result);
                },
            });
        });
    }

    /** 模拟默认 form 行为，看是否被错误序列化 */
    private probePostNoContentType(name: string, url: string, data: object): Promise<ProbeResult> {
        return new Promise((resolve) => {
            wx!.request({
                url,
                method: 'POST',
                data,
                success: (res) => {
                    const parsed = this.parseBody(res.data);
                    const result: ProbeResult = {
                        name,
                        ok: parsed?.code === 0,
                        url,
                        dataType: 'object',
                        dataPreview: JSON.stringify(data),
                        statusCode: res.statusCode,
                        raw: res.data,
                        code: parsed?.code,
                        msg: parsed?.msg,
                    };
                    console.log('[LoginUrlProbe]', name, result);
                    resolve(result);
                },
                fail: (err) => {
                    resolve({
                        name,
                        ok: false,
                        url,
                        dataType: 'object',
                        dataPreview: JSON.stringify(data),
                        errMsg: err.errMsg,
                    });
                },
            });
        });
    }

    private parseBody(raw: unknown): { code?: number; msg?: string } | null {
        if (raw == null) return null;
        if (typeof raw === 'string') {
            try {
                return JSON.parse(raw) as { code?: number; msg?: string };
            } catch {
                return null;
            }
        }
        return raw as { code?: number; msg?: string };
    }
}
