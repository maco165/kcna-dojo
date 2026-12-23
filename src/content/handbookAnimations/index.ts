// ハンドブックの「動きで見る」の目録 (トピックの id → 題)。題は最初から出し、中身 (<トピックの id>.ts) はそのトピックを開いたときだけ読む
import type { StepAnimationData } from '../../lib/animation';

export const ANIMATIONS: Record<string, string> = {
  'core-concepts': 'kubectl apply から Pod が動くまで',
  scheduling: 'Pod を置くノードが決まるまで',
  networking: 'Service の名前で呼んで、Pod に届くまで',
};
const FILES = import.meta.glob<StepAnimationData>(['./*.ts', '!./index.ts'], { import: 'default' });
export const ANIMATION_FILES = Object.keys(FILES).map((k) => k.slice(2, -3));

export const hasAnimation = (topicId: string) => Object.hasOwn(ANIMATIONS, topicId);
export const loadAnimation = (topicId: string) => FILES[`./${topicId}.ts`]();
