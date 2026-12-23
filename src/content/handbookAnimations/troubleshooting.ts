// Pod が動いて通信が届くまでの 4 つの場所のどこで止まったかを、症状から絞る
import { box, boxes, label, move, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const PLACES = ['置く', '取る', '動く', 'つながる'];
const SUB = ['ノード', 'イメージ', 'コンテナ', 'Service'];
/** stop は止まった場所。そこより前は済んでいる */
const road = (stop: number): Part[] => boxes('p', 6, 40, 78, 48, 90, 0, PLACES.map((t, i) => [t, i < stop ? 'ok' : i === stop ? 'warn' : 'dim', SUB[i]] as const));
const pod = (i: number, tone: Tone = 'accent') => box('pod', 16 + i * 90, 100, 58, 28, 'Pod', tone);
const look = (status: string, cmd: string, why: string): Part[] => [label('sl', 10, 154, '状態', 'dim', 'start'), box('st', 60, 140, 240, 28, status, 'warn'), label('cl', 10, 192, '見る', 'dim', 'start'), box('cmd', 60, 178, 240, 28, cmd, 'accent'), label('wl', 10, 230, '原因', 'dim', 'start'), box('why', 60, 216, 240, 28, why)];

const animation: StepAnimationData = {
  steps: [
    step('Pod は、4 つの場所を順に進む', 'Pod は、ノードに置かれ、イメージを取り、コンテナが動き、Service からつながります。どこで止まったかが分かれば、見る所も決まります。まず kubectl get pods で状態を見ます。', road(4), pod(0), move('m', [[45, 114], [315, 114]], 'Pod', 'ok', 4), box('cmd', 60, 178, 240, 28, 'kubectl get pods', 'accent')),
    step('Pending なら、ノードに置けていない', 'Pending のまま動かないときの多くは、CPU やメモリが足りず、置けるノードがない場合です。kubectl describe pod の末尾の Events に、スケジューラーが置けなかった理由が出ます。', road(0), pod(0, 'warn'), look('Pending', 'kubectl describe pod', 'CPU が足りないなど')),
    step('ImagePullBackOff なら、イメージが取れない', 'ノードには置けましたが、イメージが取れていません。名前やタグの書き間違いか、認証の要るレジストリに認証なしで取りに行ったかが、よくある原因です。これも Events で分かります。', road(1), pod(1, 'warn'), look('ImagePullBackOff', 'kubectl describe pod', '名前・タグ・認証')),
    step('CrashLoopBackOff なら、起動しては落ちる', 'イメージは取れて、コンテナも起動しましたが、すぐ終わっています。今のコンテナには落ちた理由が残っていないことがあるので、--previous で 1 つ前のコンテナのログを読みます。', road(2), pod(2, 'warn'), look('CrashLoopBackOff', 'kubectl logs --previous', 'アプリや設定の誤り')),
    step('Running なのに届かないなら、Service を見る', 'Service からつながらないときは、READY も見ます。EndpointSlice に Pod の IP が無ければ、Service の selector が Pod のラベルと合っているかを確かめます。書き間違いがよくある原因です。', road(3), pod(3, 'warn'), look('Running', 'kubectl get endpointslices', 'selector とラベルの違い')),
  ],
};
export default animation;
