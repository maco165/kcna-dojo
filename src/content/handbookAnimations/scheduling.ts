// Pod の置き場所が決まるまで。5 台のノードを条件で絞り、点を付けて 1 台に決める。点の数は説明のための例
import { box, label, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const NODES = [
  { name: 'A', cpu: '0.5', disk: 'ssd', taint: false },
  { name: 'B', cpu: '3', disk: 'hdd', taint: false },
  { name: 'C', cpu: '3', disk: 'ssd', taint: true },
  { name: 'D', cpu: '2', disk: 'ssd', taint: false },
  { name: 'E', cpu: '3', disk: 'ssd', taint: false },
];
const X = (i: number) => 5 + i * 71;
type Row = 'cpu' | 'disk' | 'taint';
/** out は外れたノードの数 (A から順に外れる)。look は今見ている条件 */
const nodes = (out: number, look?: Row, best = false): Part[] =>
  NODES.flatMap((n, i): Part[] => {
    const now = look !== undefined && i === out - 1;
    const gone = i < out && !now;
    const head: Tone = now ? 'warn' : gone ? 'dim' : best ? (i === 4 ? 'ok' : 'plain') : out > 0 ? 'ok' : 'plain';
    const cell = (r: Row): Tone => (now && look === r ? 'warn' : gone ? 'dim' : look === r ? 'accent' : 'plain');
    return [
      box(`n${i}`, X(i), 88, 66, 28, `ノード ${n.name}`, head),
      box(`c${i}`, X(i), 120, 66, 24, `空き ${n.cpu}`, cell('cpu')),
      box(`d${i}`, X(i), 148, 66, 24, n.disk, cell('disk')),
      box(`t${i}`, X(i), 176, 66, 24, n.taint ? 'taint 有' : 'taint 無', cell('taint')),
      ...(i < out ? [label(`x${i}`, X(i) + 33, 212, '外れる', now ? 'warn' : 'dim')] : []),
    ];
  });
const pod = (tone: Tone = 'accent') => box('pod', 105, 6, 150, 44, 'Pod', tone, 'CPU 1・ssd');
const left = (t: string) => label('left', 180, 70, t);
const scores = (): Part[] => [label('s3', X(3) + 33, 212, '60 点'), label('s4', X(4) + 33, 212, '75 点', 'ok')];

const animation: StepAnimationData = {
  title: 'Pod を置くノードが決まるまで',
  steps: [
    step('置き場所の決まっていない Pod がある', 'この Pod の条件は 2 つです。CPU を 1 コア確保できること (requests) と、disktype=ssd のラベルを持つノードであること (nodeSelector)。ノードは A から E の 5 台あります。', pod(), left('候補は 5 台'), nodes(0)),
    step('絞る: CPU の空きは足りるか', 'まずフィルタリングで、置けるノードに絞ります。ノード A の空きは 0.5 コアなので外れます。空きは、今使っている量ではなく、すでにある Pod の requests の合計から計算します。', pod(), left('候補は 4 台'), nodes(1, 'cpu')),
    step('絞る: ラベルは合うか', 'ノード B は CPU に余裕がありますが、ラベルが disktype=hdd です。nodeSelector に書いたラベルをすべて持つノードにしか置けないので、B も外れます。', pod(), left('候補は 3 台'), nodes(2, 'disk')),
    step('絞る: taint に退けられないか', 'ノード C には taint (合わない Pod を退ける印。効果は NoSchedule) があります。この Pod に合う toleration は無いので外れます。1 台も残らなければ、Pod は Pending のまま待ちます。', pod(), left('候補は 2 台'), nodes(3, 'taint')),
    step('点を付けて、順位を決める', '次はスコアリングです。残った D と E に点を付けます。見方はいくつもあり、その 1 つが「空きの多いノードほど高い点」です。この例では、空きの多い E が上になりました (点の数は例です)。', pod(), left('点の高いほうへ'), nodes(3, undefined, true), scores()),
    step('最高点のノードに割り当てる', 'Pod をノード E に割り当て、その結果を API サーバーに伝えます。同じ点のノードが並んだら、その中からランダムに選びます。このあと、E の kubelet がコンテナを動かします。', nodes(3, undefined, true), left('ノード E に決まり'), scores(), box('pod', X(4), 224, 66, 40, 'Pod', 'ok')),
  ],
};
export default animation;
