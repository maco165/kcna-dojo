// 健康な宛先への振り分け、L4 と L7 の違い、Kubernetes の LoadBalancer の Service
import { box, boxes, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const lb = (s: string) => box('lb', 118, 106, 100, 52, s === 'L7' ? 'L7 の LB' : s === 'L4' ? 'L4 の LB' : 'LB', 'accent', s === 'L7' ? '中身まで見る' : s === 'L4' ? '接続を見る' : '振り分ける');
const user = box('user', 6, 110, 72, 44, '利用者');
const IN = line('in', [[78, 132], [116, 132]], 'accent', true);
const Y = [40, 110, 180];
const out = (i: number, tone: Tone, flow = true): Part => line(`o${i}`, [[218, 132], [240, 132], [240, Y[i] + 22], [262, Y[i] + 22]], tone, flow);
const targets = (items: readonly (readonly [string, Tone, string])[]): Part[] => boxes('t', 264, Y[0], 90, 44, 0, 70, items);

const animation: StepAnimationData = {
  steps: [
    step('1 つの入口で受けて、振り分ける', '利用者は、ロードバランサー (LB) の住所だけを知っていれば届きます。後ろに同じサーバーを何台か並べ、通信を振り分けるので、1 台に集まらず、台数も増やせます。', user, IN, lb(''), out(0, 'accent'), out(1, 'accent'), out(2, 'accent'), targets([['サーバー', 'ok', 'A'], ['サーバー', 'ok', 'B'], ['サーバー', 'ok', 'C']])),
    step('健康な宛先にだけ送る', 'ロードバランサーは、宛先が応えるかを定期的に確かめます (ヘルスチェック)。B が応えなくなると、B には送らず、A と C に送ります。B が元気に戻れば、また送り始めます。', user, IN, lb(''), out(0, 'accent'), out(1, 'warn', false), out(2, 'accent'), targets([['サーバー', 'ok', 'A'], ['サーバー', 'warn', '応えない'], ['サーバー', 'ok', 'C']])),
    step('L4 は、接続の単位で決める', 'L4 のロードバランサーは、IP とポートと接続を見ます。HTTP の中身は読みません。AWS の NLB では、1 つの TCP 接続は、続いている間は同じ宛先に送られます。', user, IN, lb('L4'), out(0, 'dim', false), out(1, 'accent'), out(2, 'dim', false), targets([['サーバー', 'plain', 'A'], ['サーバー', 'ok', 'B'], ['サーバー', 'plain', 'C']]), label('cap', 168, 182, 'TCP の接続', 'accent')),
    step('L7 は、リクエストの中身で決める', 'L7 のロードバランサーは、HTTP のホスト名やパスまで読みます。/cart は買い物かご、/img は画像、と別のサービスに送れます。AWS の ALB や、Kubernetes の Ingress がこの役です。', user, IN, lb('L7'), out(0, 'dim', false), out(1, 'dim', false), out(2, 'accent'), targets([['トップ', 'plain', '/'], ['かご', 'plain', '/cart'], ['画像', 'ok', '/img']]), label('cap', 168, 182, 'GET /img/a', 'accent')),
    step('Kubernetes では、Service から作れる', 'Service の type を LoadBalancer にすると、クラウドが外のロードバランサーを用意し、各ノードのポートへ向けます。そこから Pod に届きます。k3s では、ServiceLB がこの役です。', user, IN, box('lb', 118, 106, 100, 52, '外の LB', 'accent', 'クラウドが用意'), out(0, 'accent'), out(2, 'accent'), box('t0', 264, 40, 90, 44, 'ノード 1', 'ok', '同じポート'), box('t2', 264, 180, 90, 44, 'ノード 2', 'ok', '同じポート'), box('svc', 82, 10, 172, 44, 'Service', 'accent', 'type: LoadBalancer'), line('mk', [[168, 54], [168, 104]], 'accent', true)),
  ],
};
export default animation;
