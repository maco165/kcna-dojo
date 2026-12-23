// Deployment のローリング更新。replicas: 4、maxSurge と maxUnavailable は既定の 25% (どちらも 1 つ)
import { box, label, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const X = (i: number) => 98 + i * 52;
/** ReplicaSet の行。y は上端、n は Pod の数 */
const rs = (id: string, y: number, name: string, tones: readonly Tone[]): Part[] => [box(`${id}rs`, 6, y, 82, 44, 'ReplicaSet', tones.length ? 'plain' : 'dim', name), ...tones.map((t, i) => box(`${id}${i}`, X(i), y, 46, 44, name, t))];
const dep = (v: string, tone: Tone = 'plain') => box('dep', 110, 10, 140, 44, 'Deployment', tone, `イメージ ${v}`);
const total = (t: string, tone: Tone = 'plain') => label('sum', 180, 238, t, tone);
const OK4: Tone[] = ['ok', 'ok', 'ok', 'ok'];

const animation: StepAnimationData = {
  steps: [
    step('v1 の Pod が 4 つ動いている', 'Deployment に「v1 を 4 つ」と宣言してあります。Deployment が作った ReplicaSet が、4 つの Pod を保っています。ここに新しい版 v2 を、サービスを止めずに出します。', dep('v1'), rs('a', 90, 'v1', OK4), total('使える Pod: 4')),
    step('v2 を宣言すると、新しい ReplicaSet ができる', 'イメージを v2 に書き換えて apply すると、v2 用の ReplicaSet ができます。既定では、合計を 25% (ここでは 1 つ) 多くでき、使えない数も 1 つまで許すので、v1 を 1 つ減らし、v2 を 2 つ作ります。', dep('v2', 'accent'), rs('a', 90, 'v1', ['ok', 'ok', 'ok']), rs('b', 164, 'v2', ['accent', 'accent']), total('使える Pod: 3 (準備中 2)')),
    step('準備ができた分だけ、古い Pod を減らす', 'v2 の Pod が使えるようになると、その分だけ v1 を減らし、また v2 を足します。使えない数は 1 つまでなので、入れ替えの途中でも、いつも 3 つ以上が応えられます。', dep('v2', 'accent'), rs('a', 90, 'v1', ['ok']), rs('b', 164, 'v2', ['ok', 'ok', 'accent', 'accent']), total('使える Pod: 3 (準備中 2)')),
    step('全部が v2 になる。v1 の ReplicaSet は残る', '4 つとも v2 になりました。v1 の ReplicaSet は、Pod が 0 のまま残っています。kubectl rollout status で、入れ替えが終わるまでの進み具合を見られます。', dep('v2'), rs('a', 90, 'v1', []), rs('b', 164, 'v2', OK4), total('使える Pod: 4')),
    step('まずければ、1 つ前に戻せる', 'v2 に問題が見つかったら、kubectl rollout undo です。残っていた v1 の ReplicaSet の Pod を増やし、v2 を減らします。戻すときも、同じように少しずつ入れ替わります。', dep('v1', 'accent'), rs('a', 90, 'v1', OK4), rs('b', 164, 'v2', []), total('kubectl rollout undo', 'accent')),
  ],
};
export default animation;
