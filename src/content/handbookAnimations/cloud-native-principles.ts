// 負荷に合わせて Pod とノードが増え、減り、0 まで縮む。数は例
import { box, frame, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

/** 1 ノードに Pod が 3 つまで入る例 */
const node = (i: number, tones: readonly Tone[]): Part[] => [frame(`n${i}`, 8 + i * 176, 126, 168, 74), label(`nl${i}`, 18 + i * 176, 140, `ノード ${i + 1}`, 'dim', 'start'), ...tones.map((t, k) => box(`p${i * 3 + k}`, 16 + i * 176 + k * 52, 154, 48, 36, 'Pod', t))];
const load = (n: number, t: string, tone: Tone): Part[] => [label('ll', 8, 24, 'リクエスト', 'plain', 'start'), box('load', 84, 10, n, 28, t, tone)];
const hpa = (s: string, tone: Tone = 'accent'): Part[] => [box('hpa', 8, 56, 120, 44, 'HPA', tone, s)];

const animation: StepAnimationData = {
  steps: [
    step('人が書くのは、望ましい状態', 'クラウドネイティブでは、手順ではなく「どうあってほしいか」を書きます。ここでは「Pod は 2〜5 個、CPU の目標は 50%」と宣言しました。いつ増やすかは書いていません。', load(70, '少ない', 'plain'), hpa('2〜5 個・50%'), node(0, ['ok', 'ok'])),
    step('負荷が増えると、Pod が増える', 'リクエストが増えて、CPU の使用率が目標を超えました。HorizontalPodAutoscaler (HPA) が、目標に近づくように Pod の数を増やします。横に数を増やすので、水平のスケールと呼びます。', load(170, '増えた', 'warn'), hpa('2 → 3 個'), line('up', [[68, 100], [68, 124]], 'accent', true), node(0, ['ok', 'ok', 'accent'])),
    step('置き場所が無ければ、ノードを足す', 'さらに増やすと、ノードに空きがなく、Pod は Pending で待ちます。Cluster Autoscaler や Karpenter などのノードのオートスケーラーを入れておくと、それを見てノードを足します。', load(260, 'もっと増えた', 'warn'), hpa('3 → 5 個'), box('ca', 210, 56, 142, 44, 'ノードの', 'accent', 'オートスケーラー'), node(0, ['ok', 'ok', 'ok']), line('add', [[281, 100], [281, 124]], 'accent', true), node(1, ['accent', 'accent'])),
    step('負荷が減ると、元の数に戻る', '混雑が終わると、HPA は Pod を減らします。いらなくなったノードも、オートスケーラーが片付けます。余った資源を持ち続けずに済み、人が夜中に手で減らす必要はありません。', load(70, '少ない', 'plain'), hpa('5 → 2 個'), node(0, ['ok', 'ok'])),
    step('使われなければ、0 まで縮める', 'サーバーレスの仕組みには、使われない間は Pod を 0 にできるものがあります。Knative Serving では、これが既定で有効です。次のリクエストが来たら、また Pod を起動して応えます。', label('ll', 8, 24, 'リクエスト', 'plain', 'start'), label('zero', 100, 24, '無し', 'dim', 'start'), box('kn', 8, 56, 120, 44, 'Knative', 'accent', '2 → 0 個'), node(0, []), label('no', 92, 172, 'Pod は 0 個', 'dim')),
  ],
};
export default animation;
