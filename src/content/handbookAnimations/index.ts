// ハンドブックの「動きで見る」の目録。ファイル名がトピックの id。中身はそのトピックを開いたときだけ読む
import type { StepAnimationData } from '../../lib/animation';

const FILES = import.meta.glob<StepAnimationData>(['./*.ts', '!./index.ts'], { import: 'default' });

export const ANIMATION_IDS = Object.keys(FILES).map((k) => k.slice(2, -3));
export const hasAnimation = (topicId: string) => ANIMATION_IDS.includes(topicId);
export const loadAnimation = (topicId: string) => FILES[`./${topicId}.ts`]();
