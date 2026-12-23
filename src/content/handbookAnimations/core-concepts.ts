// kubectl apply から Pod が動くまで。中身はトピックの出典 (コンポーネント・コントローラー・Deployment) に合わせる
import { box, frame, label, line, move, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

type Who = 'kubectl' | 'api' | 'cm' | 'sched' | 'kubelet';
/** 部品の並び。now は今の主役 */
const base = (...now: Who[]): Part[] => {
  const t = (w: Who): Tone => (now.includes(w) ? 'accent' : 'plain');
  return [
    frame('cp', 6, 58, 348, 108),
    label('cpl', 14, 70, 'コントロールプレーン', 'dim', 'start'),
    frame('etcd', 12, 80, 100, 82),
    label('etcdl', 62, 89, 'etcd'),
    frame('n1', 6, 180, 168, 84),
    label('n1l', 166, 192, 'ノード 1', 'dim', 'end'),
    frame('n2', 186, 180, 168, 84),
    label('n2l', 346, 192, 'ノード 2', 'dim', 'end'),
    box('kubectl', 136, 8, 96, 32, 'kubectl', t('kubectl')),
    box('api', 136, 84, 96, 68, 'API サーバー', t('api')),
    box('cm', 256, 78, 94, 32, 'コントローラー', t('cm')),
    box('sched', 256, 126, 94, 32, 'スケジューラー', t('sched')),
    box('k1', 14, 204, 62, 26, 'kubelet', t('kubelet')),
    box('k2', 194, 204, 62, 26, 'kubelet', t('kubelet')),
  ];
};
/** etcd に入っている記録 */
const records = (n: number, now = -1): Part[] => ['Deployment', 'ReplicaSet', 'Pod × 2'].slice(0, n).map((t, i) => box(`r${i}`, 18, 99 + i * 20, 88, 18, t, i >= now && now >= 0 ? 'ok' : 'plain'));
/** API サーバーとのやり取り: 見つける (右向き) と、書き込みを頼む (左向き) */
const talk = (y: number): Part[] => [line('see', [[232, y], [254, y]], 'accent', true), line('tell', [[256, y + 13], [234, y + 13]], 'accent', true)];
const CM_Y = 90;
const SCHED_Y = 132;
const SAVE = line('save', [[136, 112], [114, 112]], 'accent', true);
const pods = (tone: Tone, s: string): Part[] => [box('p1', 96, 206, 70, 46, 'Pod', tone, s), box('p2', 276, 206, 70, 46, 'Pod', tone, s)];
const K1 = [[184, 152], [184, 173], [45, 173], [45, 202]] as const;
const K2 = [[184, 152], [184, 173], [225, 173], [225, 202]] as const;

const animation: StepAnimationData = {
  steps: [
    step('人が書くのは「こうなってほしい」だけ', 'nginx の Pod を 2 つ動かしてほしい、という Deployment を用意しました。どのノードで動かすかも、起動の順番も書いていません。ここから先は、クラスタの部品が受け持ちます。', base('kubectl'), box('want', 250, 8, 100, 32, 'replicas: 2', 'accent')),
    step('API サーバーが受け取り、etcd に保存する', 'kubectl は API サーバーに要求を送ります。API サーバーは中身を確かめて、etcd に保存します。kubectl の「created」は、保存できたという返事です。Pod はまだ 1 つもありません。', base('kubectl', 'api'), records(1, 0), line('req', [[184, 40], [184, 82]], 'accent', true), SAVE, move('m', [[184, 52], [184, 98]], 'Deployment')),
    step('コントローラーが、足りないものを作る', 'Deployment を見つけたコントローラーが ReplicaSet を作り、次に ReplicaSet を見つけたコントローラーが Pod を 2 つ作ります。どれも API サーバーを通した記録で、コンテナはまだ動いていません。', base('cm', 'api'), records(3, 1), talk(CM_Y), SAVE),
    step('スケジューラーが、置くノードを決める', 'スケジューラーは、ノードの決まっていない Pod を見つけ、合うノードを選びます。選んだ結果は API サーバーに伝えて記録します。ノードに直接命令するわけではありません。', base('sched', 'api'), records(3, 2), talk(SCHED_Y), SAVE, pods('dim', '予定')),
    step('kubelet が、コンテナを動かす', '各ノードの kubelet は、自分のノードに割り当てられた Pod を見つけると、コンテナランタイムに頼んでコンテナを動かします。動いたら、その状態を API サーバーに伝えます。', base('kubelet', 'api'), records(3), line('w1', K1, 'accent', true), line('w2', K2, 'accent', true), box('rt1', 14, 236, 72, 22, 'ランタイム', 'accent'), box('rt2', 194, 236, 72, 22, 'ランタイム', 'accent'), pods('ok', '実行中'), move('state', [[45, 192], [45, 173], [184, 173], [184, 164]], '状態', 'ok', 4)),
    step('1 つ消えても、また 2 つに戻る', 'Pod が 1 つ消えると、コントローラーが「2 つのはずが 1 つ」の差に気づき、新しい Pod を作ります。置くノードは、スケジューラーが選び直します。望ましい状態に近づけ続けるのが、Kubernetes の中心の考え方です。', base('cm', 'api'), records(3, 2), talk(CM_Y), SAVE, box('p1', 96, 206, 70, 46, 'Pod', 'warn', '消えた'), box('p2', 276, 204, 70, 26, 'Pod', 'ok'), move('new', [[184, 163], [184, 173], [306, 173], [306, 247]], '新しい Pod', 'ok', 4)),
  ],
};
export default animation;
