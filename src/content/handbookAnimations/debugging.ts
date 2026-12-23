// 落ち続けるコンテナを調べる: 再起動の間隔・前のコンテナのログ・exec・エフェメラルコンテナ
import { box, frame, label, line, step, type Part, type StepAnimationData } from '../../lib/animation';

const pod = (y = 60, h = 120): Part[] => [frame('pod', 120, y, 230, h), label('podl', 340, y + 14, 'Pod', 'dim', 'end')];
const you = (cmd: string) => box('you', 6, 6, 348, 34, cmd, 'accent');

const animation: StepAnimationData = {
  steps: [
    step('落ちたコンテナを、kubelet が起動し直す', 'アプリが起動してすぐ落ちています。Pod を見張っている kubelet がコンテナを起動し直しますが、原因が残っているので、また落ちます。RESTARTS の数が増えていきます。', you('kubectl get pods'), box('kl', 8, 110, 82, 40, 'kubelet', 'accent'), pod(), box('c', 160, 104, 150, 52, 'コンテナ', 'warn', '落ちた'), line('re', [[90, 130], [158, 130]], 'accent', true), label('n', 235, 204, 'RESTARTS 1 → 2 → 3', 'warn')),
    step('間隔が、だんだん延びていく', '続けて落ちると、起動し直すまでの待ち時間が 10 秒、20 秒、40 秒と延び、5 分で頭打ちになります。この待っている状態が CrashLoopBackOff です。直したのにすぐ動かないのは、このためです。', you('kubectl get pods --watch'), label('w0', 10, 78, '1 回目', 'plain', 'start'), box('b0', 70, 64, 30, 28, '10', 'warn'), label('w1', 10, 118, '2 回目', 'plain', 'start'), box('b1', 70, 104, 60, 28, '20', 'warn'), label('w2', 10, 158, '3 回目', 'plain', 'start'), box('b2', 70, 144, 120, 28, '40', 'warn'), label('w3', 10, 198, 'その先', 'plain', 'start'), box('b3', 70, 184, 280, 28, '300 秒で頭打ち', 'warn'), label('u', 70, 236, '待つ時間 (秒)', 'dim', 'start')),
    step('理由は、1 つ前のコンテナに残っている', '起動し直したばかりのコンテナのログには、まだ何も出ていないことがあります。--previous を付けると、落ちた前のコンテナのログを読めます。describe の Last State には終了コードが出ます。', you('kubectl logs web --previous'), pod(), box('c', 132, 104, 96, 52, '前', 'warn', 'エラーのログ'), box('c2', 242, 104, 96, 52, '今', 'plain', 'まだ空'), line('see', [[60, 40], [60, 200], [180, 200], [180, 158]], 'accent', true)),
    step('動いているなら、exec で中に入る', 'コンテナが動いているなら、kubectl exec で中のコマンドを動かせます。設定ファイルや環境変数を、アプリと同じ場所から確かめられます。シェルなどの道具が、イメージに要ります。', you('kubectl exec -it web -- sh'), pod(), box('c', 160, 104, 150, 52, 'コンテナ', 'ok', 'sh が動く'), line('see', [[60, 40], [60, 130], [158, 130]], 'accent', true)),
    step('道具が無ければ、調べる用のコンテナを足す', '小さなイメージには、シェルも入っていないことがあります。kubectl debug は、動いている Pod に調べる道具の入った一時的なコンテナを足します。アプリのイメージは変えません。', you('kubectl debug -it web --image=busybox …'), pod(), box('c', 132, 104, 96, 52, 'app', 'plain', 'シェルが無い'), box('c2', 242, 104, 96, 52, 'デバッグ用', 'ok', '後から足す'), line('see', [[60, 40], [60, 200], [290, 200], [290, 158]], 'accent', true)),
  ],
};
export default animation;
