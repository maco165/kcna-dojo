// ハンドブックの「動きで見る」。段ごとに図が変わり、同じ部品は次の場所まで滑って動く。
// 見えている間だけ自動で進み、終わりの段で止まる。動きを減らす設定では、押すまで進めず、図も動かさない
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/Stack';
import { ANIMATIONS, loadAnimation } from '../content/handbookAnimations';
import { animationHeading, dwell, FONT, STAGE_H, STAGE_W, textWidth, type Part, type Point, type StepAnimationData } from '../lib/animation';
import { useMediaQuery } from '../lib/useMediaQuery';
import Diagram, { type DiagramSpec } from './Diagram';

const path = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** 終わりの線の向きに合わせた矢じり */
function arrowHead(points: readonly Point[]): string {
  const [x, y] = points[points.length - 1];
  const [px, py] = points[points.length - 2];
  const a = Math.atan2(y - py, x - px);
  return [`${x},${y}`, ...[2.6, -2.6].map((r) => `${(x + 8 * Math.cos(a + r)).toFixed(1)},${(y + 8 * Math.sin(a + r)).toFixed(1)}`)].join(' ');
}

/** 図の中の動き。loop: 自動で進む間くり返す / once: 自分で送った段と終わりの段で 1 回 (5 秒以内) / stop: 「止める」を押した所で止まる */
export type Motion = 'loop' | 'once' | 'stop';

/** 道に沿って動かす。SVG の時計は図が出たときから回り続けるので、部品が出たときに自分で始める */
function Travel({ p, once }: { p: Extract<Part, { k: 'move' }>; once: boolean }) {
  const ref = useRef<SVGAnimateMotionElement>(null);
  // 描かれる前に始める (始まるまで図の左上に置かれるため)
  useLayoutEffect(() => ref.current?.beginElement?.(), []);
  return <animateMotion ref={ref} begin="indefinite" path={path(p.points)} dur={`${p.sec}s`} repeatCount={once ? 1 : 'indefinite'} fill="freeze" calcMode="linear" keyPoints="0;1;1" keyTimes="0;0.75;1" />;
}

function PartView({ p, still, once }: { p: Part; still: boolean; once: boolean }) {
  if (p.k === 'frame') return <rect className="sa-frame" x={p.x} y={p.y} width={p.w} height={p.h} rx={8} />;
  const cls = `sa sa--${p.tone}`;
  if (p.k === 'line')
    return (
      <g className={cls}>
        <path className={p.flow ? 'sa-line sa-line--flow' : 'sa-line'} d={path(p.points)} />
        <polygon className="sa-head" points={arrowHead(p.points)} />
      </g>
    );
  if (p.k === 'move') {
    const [x, y] = p.points[p.points.length - 1];
    const w = textWidth(p.t) + 10;
    return (
      <g className={cls} transform={still ? `translate(${x} ${y})` : undefined}>
        {/* 色は半透明なので、下の字が透けないように地を敷く */}
        <rect className="sa-back" x={-w / 2} y={-11} width={w} height={22} rx={6} />
        <rect className="sa-box" x={-w / 2} y={-11} width={w} height={22} rx={6} />
        <text className="sa-text" y={1} textAnchor="middle" dominantBaseline="middle" fontSize={FONT}>
          {p.t}
        </text>
        {!still && <Travel p={p} once={once} />}
      </g>
    );
  }
  const at = { transform: `translate(${p.x}px, ${p.y}px)` };
  if (p.k === 'text')
    return (
      <g className={`${cls} sa-slide`} style={at}>
        <text className="sa-text" textAnchor={p.align} dominantBaseline="middle" fontSize={FONT}>
          {p.t}
        </text>
      </g>
    );
  return (
    <g className={`${cls} sa-slide`} style={at}>
      <rect className="sa-box" width={p.w} height={p.h} rx={6} />
      <text className="sa-text" x={p.w / 2} y={p.s ? p.h / 2 - 8 : p.h / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontSize={FONT}>
        {p.t}
      </text>
      {p.s && (
        <text className="sa-text sa-text--sub" x={p.w / 2} y={p.h / 2 + 10} textAnchor="middle" dominantBaseline="middle" fontSize={FONT}>
          {p.s}
        </text>
      )}
    </g>
  );
}

/** 段 1 つの図。説明の文が隣にあるので、図そのものは読み上げない */
export function Stage({ parts, still, motion = 'once' }: { parts: readonly Part[]; still: boolean; motion?: Motion }) {
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    if (motion === 'stop') svg.current?.pauseAnimations?.();
    else svg.current?.unpauseAnimations?.();
  }, [motion]);
  const once = motion === 'once';
  return (
    <svg ref={svg} className={`sa-svg sa-svg--${motion}${still ? ' sa-svg--still' : ''}`} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
      {parts.map((p) => (
        // 道か、くり返すかどうかが変わった包みは、動きを初めからにする
        <PartView key={p.k === 'move' ? `${p.id}${path(p.points)}${once}` : p.id} p={p} still={still} once={once} />
      ))}
    </svg>
  );
}

function Player({ steps }: StepAnimationData) {
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(!still);
  /** 「止める」を押した (図の中の動きも止める) */
  const [stopped, setStopped] = useState(false);
  /** 自分で「再生」を押した (図が見えていなくても進める。横向きのスマホは、ボタンと図が同時に入らないことがある) */
  const [asked, setAsked] = useState(false);
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const root = useRef<HTMLDivElement>(null);
  const last = at === steps.length - 1;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(root.current!.querySelector('.sa-svg')!);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  // 途中で動きを減らす設定に変わったら、自動の流れも止める
  useEffect(() => {
    if (still) setPlaying(false);
  }, [still]);
  const running = playing && !hidden && (inView || asked);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setAt(at + 1);
      if (at + 1 === steps.length - 1) setPlaying(false);
    }, dwell(steps[at]));
    return () => clearTimeout(timer);
  }, [running, at, steps]);

  /** 自分で送ったら、自動の流れは止める */
  const go = (i: number) => {
    if (i < 0 || i >= steps.length) return;
    setPlaying(false);
    setStopped(false);
    setAt(i);
  };
  const toggle = () => {
    if (!playing && last) setAt(0);
    setAsked(true);
    setStopped(playing);
    setPlaying(!playing);
  };
  return (
    <div className="sa-body" ref={root}>
      <Stage parts={steps[at].parts} still={still} motion={stopped ? 'stop' : playing ? 'loop' : 'once'} />
      <div className="sa-side">
        {/* 全部の段を同じ場所に重ね、今の段だけを見せる (段が変わっても高さが変わらず、下の本文が動かない)。自動で進む間は読み上げない */}
        <div className="sa-texts" aria-live={playing ? 'off' : 'polite'}>
          {steps.map((s, i) => (
            <div key={s.title} className={i === at ? 'sa-step is-now' : 'sa-step'}>
              <h3 className="sa-step__title">{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        {/* 端の段では aria-disabled にする (disabled にすると、押していたボタンからフォーカスが外れるため) */}
        <HStack gap={2} vAlign="center">
          <Button variant="secondary" size="sm" label="前へ" className="sa-button" aria-disabled={at === 0} onClick={() => go(at - 1)} />
          <Button variant="secondary" size="sm" label={playing ? '止める' : last ? 'もう一度' : '再生'} onClick={toggle} />
          <Button variant="secondary" size="sm" label="次へ" className="sa-button" aria-disabled={last} onClick={() => go(at + 1)} />
          <span className="sa-count">
            {at + 1} / {steps.length}
          </span>
        </HStack>
      </div>
    </div>
  );
}

/** 読み込めなかったときは、止まった図 (fallback) を出す */
export default function StepAnimation({ topicId, fallback }: { topicId: string; fallback: DiagramSpec }) {
  const [data, setData] = useState<StepAnimationData | 'failed'>();
  useEffect(() => {
    let alive = true;
    loadAnimation(topicId).then(
      (d) => alive && setData(d),
      () => alive && setData('failed'),
    );
    return () => {
      alive = false;
    };
  }, [topicId]);
  return (
    <section aria-labelledby="hb-anim" className="hb-section">
      <h2 id="hb-anim" className="hb-h2">
        {animationHeading(ANIMATIONS[topicId])}
      </h2>
      {data === 'failed' ? (
        <Diagram spec={fallback} id={topicId} />
      ) : data ? (
        <Player steps={data.steps} />
      ) : (
        <div className="sa-body">
          <Stage parts={[]} still />
          <div className="sa-side" />
        </div>
      )}
    </section>
  );
}
