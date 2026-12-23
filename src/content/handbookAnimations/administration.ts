// つなぐ先 (kubeconfig) と、使ってよい量 (requests・limits・ResourceQuota・HPA)
import { box, boxes, frame, label, line, step, type Part, type StepAnimationData } from '../../lib/animation';

const config = (now: 0 | 1): Part[] => [
  frame('cfg', 98, 40, 124, 180),
  label('cfgl', 160, 54, 'kubeconfig', 'dim'),
  box('kubectl', 6, 108, 74, 44, 'kubectl', 'accent'),
  box('dev', 108, 92, 104, 44, 'dev', now === 0 ? 'accent' : 'plain', '名前空間 app'),
  box('prod', 108, 166, 104, 44, 'prod', now === 1 ? 'accent' : 'plain', '名前空間 web'),
  box('c0', 252, 92, 102, 44, '開発の', now === 0 ? 'ok' : 'dim', 'クラスタ'),
  box('c1', 252, 166, 102, 44, '本番の', now === 1 ? 'ok' : 'dim', 'クラスタ'),
  label('cur', 160, now === 0 ? 80 : 152, 'current-context', 'accent'),
];
const go = (y: number): Part[] => [line('l1', [[80, 130], [90, 130], [90, y], [106, y]], 'accent', true), line('l2', [[212, y], [250, y]], 'ok', true)];
/** CPU 4 個のノード。1 個 = 80 */
const node = (...p: Part[]): Part[] => [label('nl', 20, 64, 'ノード (CPU 4 個)', 'dim', 'start'), frame('node', 16, 78, 328, 60), ...p];

const animation: StepAnimationData = {
  steps: [
    step('kubectl は、つなぐ先を kubeconfig で知る', 'kubeconfig には、クラスタ・ユーザー・名前空間を組にしたコンテキストが並んでいます。kubectl は、今使う組 (current-context) を読んで、つなぐ先を決めます。', config(0), go(114)),
    step('use-context で、つなぐ先が切り替わる', 'kubectl config use-context prod で、今使う組が変わります。同じ kubectl get pods でも、次からは本番のクラスタに届きます。打つ前に、今の組を確かめましょう。', config(1), go(188)),
    step('requests は、場所の予約', 'コンテナには、確保してほしい量 (requests) を書けます。スケジューラーは、requests の合計がノードに収まるかで置き場所を選びます。A と B で 3 個を予約したので、残りは 1 個です。', node(box('a', 20, 84, 156, 48, 'Pod A', 'accent', 'requests 2'), box('b', 180, 84, 76, 48, 'Pod B', 'accent', '1')), label('free', 300, 108, '残り 1', 'ok')),
    step('limits は、使ってよい上限', '使ってよい上限は limits に書きます。CPU は上限に届くと、使える時間が絞られて遅くなります。メモリは上限を超えると、カーネルにプロセスを止められることがあります。', label('t1', 16, 50, 'CPU', 'plain', 'start'), frame('f1', 16, 64, 230, 40), box('u1', 20, 68, 222, 32, '上限まで使う', 'accent'), label('r1', 254, 84, '→ 遅くなる', 'plain', 'start'), label('t2', 16, 150, 'メモリ', 'plain', 'start'), frame('f2', 16, 164, 230, 40), box('u2', 20, 168, 222, 32, '上限を超える', 'warn'), label('r2', 254, 184, '→ 止まることも', 'warn', 'start')),
    step('ResourceQuota は、名前空間の合計の上限', '管理者は、名前空間ごとに使ってよい合計を決められます。上限が CPU 4 個で、1 個ずつ使う Pod が 4 つあるとき、5 つ目を作ろうとすると API サーバーが 403 で断ります。先に動いている Pod はそのままです。', label('ns', 20, 64, '名前空間 app (CPU の合計 4 個まで)', 'dim', 'start'), frame('nsf', 16, 78, 328, 60), boxes('q', 20, 84, 76, 48, 81, 0, [['Pod 1', 'ok', 'CPU 1'], ['Pod 2', 'ok', 'CPU 1'], ['Pod 3', 'ok', 'CPU 1'], ['Pod 4', 'ok', 'CPU 1']]), box('q4', 142, 196, 76, 44, 'Pod 5', 'warn', 'CPU 1'), line('no', [[180, 194], [180, 142]], 'warn'), label('x', 230, 216, '403 で断る', 'warn', 'start')),
    step('HPA は、Pod の数を変える', '目標の CPU 使用率が 50% なのに、2 つの Pod が 100% で動いています。HPA はメトリクスを見て、Pod を 4 つに増やします。使用率は requests に対する割合なので、requests が要ります。', box('hpa', 130, 24, 100, 44, 'HPA', 'accent', '目標 50%'), line('up', [[180, 68], [180, 112]], 'accent', true), boxes('q', 20, 116, 76, 48, 81, 0, [['Pod 1', 'plain', '50%'], ['Pod 2', 'plain', '50%'], ['Pod 3', 'ok', '50%'], ['Pod 4', 'ok', '50%']]), label('was', 98, 188, '前は 100%', 'dim'), label('now', 260, 188, '増えた 2 つ', 'ok')),
  ],
};
export default animation;
