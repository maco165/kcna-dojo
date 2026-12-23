// kubectl のコマンドが HTTP の要求になり、返事が表になるまで
import { box, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const ends = (k: Tone = 'accent', a: Tone = 'accent'): Part[] => [box('kubectl', 8, 70, 88, 130, 'kubectl', k), box('api', 256, 70, 96, 130, 'API サーバー', a)];
const req = (y: number, t: string, tone: Tone = 'accent', id = 'q'): Part[] => [line(id, [[98, y], [254, y]], tone, true), label(`${id}l`, 176, y - 13, t, tone)];
const res = (y: number, t: string, tone: Tone = 'ok', id = 'r'): Part[] => [line(id, [[254, y], [98, y]], tone, true), label(`${id}l`, 176, y - 13, t, tone)];

const animation: StepAnimationData = {
  steps: [
    step('まず、行き先と自分の身元を読む', 'kubectl get pods と打つと、kubectl はまず kubeconfig を読みます。分かるのは、API サーバーの URL、名乗るための資格情報、既定の名前空間です。要求はまだ送っていません。', box('cfg', 8, 8, 200, 40, 'kubeconfig', 'accent', 'URL・資格情報・名前空間'), line('rd', [[52, 48], [52, 68]], 'accent', true), ends('accent', 'dim')),
    step('コマンドが、HTTP の要求に変わる', '一覧を見る get は、HTTP の GET になります。URL には、名前空間と資源の種類が入ります。-v=6 を付けると、kubectl が送った要求の URL と動詞を自分の目で確かめられます。', ends(), req(120, 'GET'), box('url', 20, 218, 320, 32, '/api/v1/namespaces/default/pods', 'accent')),
    step('返ってきた表を、整えて見せる', 'API サーバーは、だれか・してよいかを確かめてから、一覧を返します。kubectl は表の形で返すように頼んでいるので、届いた表の列を整えて、いつもの画面に出します。', ends(), req(110, 'GET'), res(170, '200 と表'), box('tbl', 20, 218, 320, 32, 'NAME・READY・STATUS', 'ok')),
    step('apply は、まず有るかどうかを見る', '新しいマニフェストを apply すると、既定のやり方では、まず GET で探します。404 (まだ無い) が返ったら、POST で作ります。もう有るときは、差を手元で計算して送ります。', ends(), req(100, 'GET', 'accent', 'q1'), res(140, '404 まだ無い', 'warn', 'r1'), req(180, 'POST で作る', 'ok', 'q2')),
    step('--server-side なら、1 本で済む', 'server-side apply では、マニフェストを PATCH の 1 本で送り、差の計算を API サーバーに任せます。どの欄をだれが管理しているかも記録するので、取り合いになれば conflict と知らせます。', ends(), req(120, 'PATCH'), box('mf', 196, 218, 156, 40, 'managedFields', 'ok', '欄ごとの持ち主'), line('w', [[304, 200], [304, 216]], 'ok')),
  ],
};
export default animation;
