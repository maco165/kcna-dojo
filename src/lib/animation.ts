// ハンドブックの「動きで見る」の様式と、図を書くための短い道具。データは src/content/handbookAnimations/<トピックの id>.ts。
// 図は段 (step) ごとの部品の並び。同じ id の部品は、次の段の場所まで滑って動く (components/StepAnimation.tsx)。
export const STAGE_W = 360;
export const STAGE_H = 270;

/** 色の意味。plain: ふつう / accent: 今の主役 / ok: できた・残った / warn: 外れた・消えた / dim: 今は脇役 */
export type Tone = 'plain' | 'accent' | 'ok' | 'warn' | 'dim';
export type Point = readonly [number, number];
export type Part =
  | { k: 'box'; id: string; x: number; y: number; w: number; h: number; t: string; s?: string; tone: Tone }
  /** 枠。中に箱を置く (字は label で添える) */
  | { k: 'frame'; id: string; x: number; y: number; w: number; h: number }
  /** align は x が指す所 (start: 左端、middle: 中央、end: 右端)。y は字の中央 */
  | { k: 'text'; id: string; x: number; y: number; t: string; tone: Tone; align: 'start' | 'middle' | 'end' }
  /** flow は点線が流れる (通信や見張り)。終わりに矢じりが付く */
  | { k: 'line'; id: string; points: readonly Point[]; tone: Tone; flow: boolean }
  /** 道に沿ってくり返し動く包み。動きを減らす設定では、道の終わりに置く */
  | { k: 'move'; id: string; points: readonly Point[]; t: string; tone: Tone; sec: number };

export type Step = { title: string; text: string; parts: readonly Part[] };
export type StepAnimationData = { steps: readonly Step[] };

export const box = (id: string, x: number, y: number, w: number, h: number, t: string, tone: Tone = 'plain', s?: string): Part => ({ k: 'box', id, x, y, w, h, t, s, tone });
export const frame = (id: string, x: number, y: number, w: number, h: number): Part => ({ k: 'frame', id, x, y, w, h });
export const label = (id: string, x: number, y: number, t: string, tone: Tone = 'plain', align: 'start' | 'middle' | 'end' = 'middle'): Part => ({ k: 'text', id, x, y, t, tone, align });
export const line = (id: string, points: readonly Point[], tone: Tone = 'plain', flow = false): Part => ({ k: 'line', id, points, tone, flow });
export const move = (id: string, points: readonly Point[], t: string, tone: Tone = 'accent', sec = 3): Part => ({ k: 'move', id, points, t, tone, sec });
/** 同じ大きさの箱を dx・dy ずつずらして並べる。id は <id>0 から */
export const boxes = (id: string, x: number, y: number, w: number, h: number, dx: number, dy: number, items: readonly (readonly [t: string, tone?: Tone, s?: string])[]): Part[] => items.map(([t, tone, s], i) => box(`${id}${i}`, x + i * dx, y + i * dy, w, h, t, tone, s));
export const step = (title: string, text: string, ...parts: (Part | readonly Part[])[]): Step => ({ title, text, parts: parts.flat() as Part[] });

/** 図の字の大きさ。幅 390 のスマホで約 13px、幅 360 で約 12px、幅 320 で約 10px になる */
export const FONT = 13;
/** 図の字の幅の見積もり (全角は字の大きさ、半角はその 6 割) */
export const textWidth = (t: string) => [...t].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 7.6 : FONT), 0);
/** 自動で流れるときに 1 段にとどまる時間 (ミリ秒)。1 分に 500 字ほどを読む速さと、図を見る 2 秒 */
export const dwell = (s: Pick<Step, 'title' | 'text'>) => 2000 + (s.title.length + s.text.length) * 120;
/** 画面と書き出しで同じ見出し */
export const animationHeading = (title: string) => `動きで見る: ${title}`;
