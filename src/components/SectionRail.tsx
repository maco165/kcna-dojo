import { useEffect, useRef, useState } from 'react';
import { scroller } from '../lib/scrollMemory';

export type RailItem = { id: string; label: string };

/** 今いる段を決める線 (画面の上から 4 割) */
const LINE = 0.4;

/**
 * 右端のセクションガイド。段ごとの印を縦に並べ、今いる段を強調し、次の印までの線を読み進めた分だけ塗る (線は段の側から引くので、段 i には i+1 番目の割合を渡す)。
 * 印を押すとその段へ送る (履歴は足さない)。段の名前は常に出し、広い画面 (1360px 以上) だけで出す (CSS)。
 */
export default function SectionRail({ items, label = 'このページの段' }: { items: RailItem[]; label?: string }) {
  const [current, setCurrent] = useState(0);
  const [fills, setFills] = useState<number[]>([]);
  const frame = useRef(0);

  useEffect(() => {
    const el = scroller();
    const update = () => {
      frame.current = 0;
      const line = window.innerHeight * LINE;
      const tops = items.map((it) => document.getElementById(it.id)?.getBoundingClientRect().top ?? Infinity);
      let cur = 0;
      tops.forEach((t, i) => {
        if (t <= line) cur = i;
      });
      // 最後まで読んだら最後の段にする (短い段は線に届かないため)
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
      if (atEnd) cur = items.length - 1;
      setCurrent(cur);
      setFills(
        tops.map((t, i) => {
          if (i === 0) return 0;
          if (atEnd) return 1;
          const a = tops[i - 1];
          return Math.min(1, Math.max(0, (line - a) / Math.max(1, t - a)));
        }),
      );
    };
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    update();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame.current);
    };
  }, [items]);

  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <nav className="rail" aria-label={label}>
      <ol>
        {items.map((it, i) => (
          <li key={it.id} className={i < current ? 'rail-item is-passed' : 'rail-item'} style={{ ['--fill' as string]: fills[i + 1] ?? 0 }}>
            <a
              href={`#${it.id}`}
              aria-current={i === current ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(it.id)?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
              }}
            >
              <span className="rail-mark" aria-hidden="true" />
              <span className="rail-label">{it.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
