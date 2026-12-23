// ハンドブックの「動きで見る」(src/content/handbookAnimations・components/StepAnimation.tsx)
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StepAnimation from '../src/components/StepAnimation';
import { HANDBOOK_TOPICS } from '../src/content/handbook';
import * as catalog from '../src/content/handbookAnimations';
import { HANDBOOK_FIGURES } from '../src/content/handbookFigures';
import { dwell, STAGE_H, STAGE_W, textWidth, type Part } from '../src/lib/animation';

vi.mock('../src/content/handbookAnimations', async (original) => {
  const m = await original<typeof import('../src/content/handbookAnimations')>();
  return { ...m, loadAnimation: vi.fn(m.loadAnimation) };
});
const { ANIMATIONS, ANIMATION_FILES, loadAnimation } = catalog;
const ANIMATION_IDS = Object.keys(ANIMATIONS);

const box = (p: Part) => (p.k === 'box' ? { x: p.x, y: p.y, w: p.w, h: p.h } : p.k === 'text' ? { x: p.align === 'start' ? p.x : p.align === 'end' ? p.x - textWidth(p.t) : p.x - textWidth(p.t) / 2, y: p.y - 7, w: textWidth(p.t), h: 14 } : undefined);

describe('「動きで見る」のデータ', () => {
  it('目録とファイルがそろい、知らないトピックのものは無い', () => {
    expect(ANIMATION_IDS).toEqual(expect.arrayContaining(['core-concepts', 'networking', 'scheduling']));
    expect(ANIMATION_FILES.sort()).toEqual([...ANIMATION_IDS].sort());
    expect(ANIMATION_IDS.filter((id) => !HANDBOOK_TOPICS.some((t) => t.id === id))).toEqual([]);
  });

  for (const id of ANIMATION_IDS)
    it(`${id}: 4〜6 段で、説明は 120 字まで、図は枠と箱に収まり、箱と字が重ならない`, async () => {
      const { steps } = await loadAnimation(id);
      expect(steps.length).toBeGreaterThanOrEqual(4);
      expect(steps.length).toBeLessThanOrEqual(6);
      expect(new Set(steps.map((s) => s.title)).size).toBe(steps.length);
      const bad: string[] = [];
      for (const s of steps) {
        const ng = (m: string) => bad.push(`「${s.title}」${m}`);
        if (s.text.length > 120) ng(`説明が ${s.text.length} 字`);
        const ids = s.parts.map((p) => p.id);
        if (new Set(ids).size !== ids.length) ng('id が重なる');
        for (const p of s.parts) {
          if (p.k === 'box') for (const t of [p.t, p.s]) if (t && textWidth(t) > p.w - 2) ng(`箱「${t}」の字がはみ出す (${Math.round(textWidth(t))} > ${p.w})`);
          const pts = 'points' in p ? p.points.map(([x, y]) => (p.k === 'move' ? { x: x - textWidth(p.t) / 2 - 5, y: y - 11, w: textWidth(p.t) + 10, h: 22 } : { x, y, w: 0, h: 0 })) : [p.k === 'frame' ? p : box(p)!];
          for (const r of pts) if (r.x < 0 || r.y < 0 || r.x + r.w > STAGE_W || r.y + r.h > STAGE_H) ng(`${p.id} が枠の外`);
        }
        const solid = s.parts.filter((p) => p.k === 'box' || p.k === 'text').map((p) => ({ id: p.id, r: box(p)! }));
        for (const [i, a] of solid.entries())
          for (const b of solid.slice(i + 1)) if (a.r.x < b.r.x + b.r.w && b.r.x < a.r.x + a.r.w && a.r.y < b.r.y + b.r.h && b.r.y < a.r.y + a.r.h) ng(`${a.id} と ${b.id} が重なる`);
      }
      // 続く段で同じ部品の並びが入れ替わると、DOM が差し替わって滑らずに飛ぶ
      for (const [i, s] of steps.slice(1).entries()) {
        const a = steps[i].parts.map((p) => p.id), b = s.parts.map((p) => p.id);
        if (a.filter((x) => b.includes(x)).join() !== b.filter((x) => a.includes(x)).join()) bad.push(`「${s.title}」前の段と部品の順が違う`);
      }
      expect(bad).toEqual([]);
    });
});

describe('「動きで見る」の画面', () => {
  let host: HTMLDivElement;
  let root: Root;
  let reduced = false;
  let show: (on: boolean) => void;
  let threshold: unknown;
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    reduced = false;
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced && query.includes('reduced-motion'), media: query, addEventListener: () => {}, removeEventListener: () => {} }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (e: { isIntersecting: boolean }[]) => void, o: { threshold: number }) {
          threshold = o.threshold;
          show = (on) => cb([{ isIntersecting: on }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const open = async () => {
    await loadAnimation('scheduling');
    await act(async () => root.render(createElement(StepAnimation, { topicId: 'scheduling', fallback: HANDBOOK_FIGURES.scheduling })));
    await vi.waitFor(() => expect(host.querySelector('.sa-count')).not.toBeNull());
  };
  const count = () => host.querySelector('.sa-count')!.textContent;
  const button = (name: string) => [...host.querySelectorAll('button')].find((b) => b.textContent === name || b.getAttribute('aria-label') === name)!;
  const pass = async (ms: number) => act(async () => void vi.advanceTimersByTime(ms));

  it('見えている間だけ進み、自分で送ると止まり、終わりの段で止まる', async () => {
    await open();
    const { steps } = await loadAnimation('scheduling');
    vi.useFakeTimers();
    await pass(100_000);
    expect(count()).toBe('1 / 6');
    await act(async () => show(true));
    await pass(dwell(steps[0]));
    expect(count()).toBe('2 / 6');
    await act(async () => button('次へ').click());
    await pass(100_000);
    expect(count()).toBe('3 / 6');
    await act(async () => button('再生').click());
    for (let i = 0; i < 10; i++) await pass(30_000);
    expect(count()).toBe('6 / 6');
    await act(async () => button('もう一度').click());
    expect(count()).toBe('1 / 6');
  });

  it('動きを減らす設定では、押すまで進まず、動く包みも出さない', async () => {
    reduced = true;
    await open();
    vi.useFakeTimers();
    await act(async () => show(true));
    await pass(100_000);
    expect(count()).toBe('1 / 6');
    expect(host.querySelector('.sa-svg--still')).not.toBeNull();
    expect(host.querySelector('animateMotion')).toBeNull();
  });

  it('図の 6 割が見えていて、タブを見ている間だけ進む。「再生」を押したら、図が見えていなくても進む', async () => {
    await open();
    const { steps } = await loadAnimation('scheduling');
    expect(threshold).toBe(0.6);
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const seen = () => act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    vi.useFakeTimers();
    await act(async () => show(true));
    await seen();
    await pass(100_000);
    expect(count()).toBe('1 / 6');
    hidden.mockReturnValue(false);
    await seen();
    await pass(dwell(steps[0]));
    expect(count()).toBe('2 / 6');
    await act(async () => show(false));
    await pass(100_000);
    expect(count()).toBe('2 / 6');
    await act(async () => button('止める').click());
    expect(host.querySelector('.sa-svg--stop')).not.toBeNull();
    await act(async () => button('再生').click());
    await pass(dwell(steps[1]));
    expect(count()).toBe('3 / 6');
  });

  it('端の段でもボタンはフォーカスを失わず、押しても動かない', async () => {
    await open();
    for (let i = 0; i < 7; i++) await act(async () => { button('次へ').focus(); button('次へ').click(); });
    expect(count()).toBe('6 / 6');
    expect(document.activeElement).toBe(button('次へ'));
    expect(button('次へ').getAttribute('aria-disabled')).toBe('true');
    expect(host.querySelector('.sa-svg--once')).not.toBeNull();
  });

  it('読み込めなければ、止まった図に戻る (ガイドの行き先は残る)', async () => {
    vi.mocked(loadAnimation).mockRejectedValueOnce(new Error('offline'));
    await act(async () => root.render(createElement(StepAnimation, { topicId: 'scheduling', fallback: HANDBOOK_FIGURES.scheduling })));
    expect(host.querySelector('figure.dg')).not.toBeNull();
    expect(host.querySelector('#hb-anim')).not.toBeNull();
  });
});
