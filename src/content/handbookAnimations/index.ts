// ハンドブックの「動きで見る」の目録 (トピックの id → 題)。題は最初から出し、中身 (<トピックの id>.ts) はそのトピックを開いたときだけ読む
import type { StepAnimationData } from '../../lib/animation';

export const ANIMATIONS: Record<string, string> = {
  'core-concepts': 'kubectl apply から Pod が動くまで',
  scheduling: 'Pod を置くノードが決まるまで',
  networking: 'Service の名前で呼んで、Pod に届くまで',
  administration: 'つなぐ先を選び、使ってよい量を決める',
  containerization: 'イメージが作られ、コンテナとして動くまで',
  security: '要求が関所を通り、受け入れられるまで',
  troubleshooting: '症状から、止まった場所を絞る',
  storage: 'Pod が消えても、データが残るまで',
  'application-delivery': '止めずに、新しい版へ入れ替わるまで',
  debugging: '落ち続けるコンテナの中を調べる',
  observability: '「遅い」から、原因にたどり着くまで',
  'cloud-native-principles': '負荷に合わせて増え、0 まで縮む',
  'kubectl-internals': 'コマンドが HTTP の要求になるまで',
  'linux-internals': 'コマンドが、カーネルに頼んで動くまで',
  'container-internals': 'ふつうのプロセスが、コンテナになるまで',
  'authn-authz-basics': '「だれか」が決まり、「してよいか」が決まるまで',
  'cicd-pipeline': 'コミットが、クラスタに届くまで',
  'infrastructure-as-code': '書いた設定が、実物になるまで',
  'load-balancers': '通信が、健康な宛先に振り分けられるまで',
  'k3s-vs-kubernetes': '同じ部品が、1 つにまとまるまで',
  'setup-k3s': 'マシン 1 台が、練習用のクラスターになるまで',
};
const FILES = import.meta.glob<StepAnimationData>(['./*.ts', '!./index.ts'], { import: 'default' });
export const ANIMATION_FILES = Object.keys(FILES).map((k) => k.slice(2, -3));

export const hasAnimation = (topicId: string) => Object.hasOwn(ANIMATIONS, topicId);
export const loadAnimation = (topicId: string) => FILES[`./${topicId}.ts`]();
