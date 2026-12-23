// ふつうのプロセスに、見える範囲・使える量・自分のファイルを付けるとコンテナになる
import { box, boxes, frame, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const host = (t = 'ホスト'): Part[] => [frame('host', 8, 8, 344, 254), label('hostl', 18, 22, t, 'dim', 'start')];
const wall = (t: string, tone: Tone = 'ok'): Part[] => [frame('wall', 176, 34, 166, 150), label('walll', 259, 48, t, tone)];
const kernel = (tone: Tone = 'plain') => box('kern', 20, 214, 320, 36, 'カーネル', tone);

const animation: StepAnimationData = {
  steps: [
    step('はじめは、ふつうのプロセス', 'アプリをそのまま動かすと、ホストのほかのプロセスも、ファイルも、ネットワークも見えます。CPU やメモリも、使えるだけ使えてしまいます。ここから 1 つずつ分けていきます。', host(), boxes('o', 24, 60, 110, 36, 0, 48, [['プロセス', 'plain'], ['プロセス', 'plain']]), box('app', 204, 82, 110, 44, 'アプリ', 'accent', 'PID 4120'), line('see', [[202, 104], [138, 104]], 'warn', true), label('seel', 170, 168, '全部見える', 'warn'), kernel()),
    step('namespaces で、見える範囲を分ける', 'カーネルの namespaces の中で動かすと、アプリには自分専用のプロセスの番号・ホスト名・ネットワークがあるように見えます。中の最初のプロセスは PID 1 です。ホストからは、別の番号 (4120 など) で見えます。', host(), boxes('o', 24, 60, 110, 36, 0, 48, [['プロセス', 'dim'], ['プロセス', 'dim']]), wall('namespaces'), box('app', 204, 82, 110, 44, 'アプリ', 'ok', '中では PID 1'), kernel('accent')),
    step('cgroups で、使える量を決める', 'cgroups は、プロセスの組ごとに CPU やメモリの量を制限し、使った量を測ります。Pod の limits は、最後はここで守られます。CPU は絞られ、メモリは超えると止められることがあります。', host(), boxes('o', 24, 60, 110, 36, 0, 48, [['プロセス', 'dim'], ['プロセス', 'dim']]), wall('namespaces と cgroups'), box('app', 204, 82, 110, 44, 'アプリ', 'ok', '中では PID 1'), box('lim', 190, 140, 138, 34, 'メモリ 256Mi まで', 'accent'), kernel('accent')),
    step('イメージから、自分のファイルを持たせる', 'イメージの層を重ねて展開すると、アプリ専用の / (ルート) になります。ホストのファイルではなく、イメージの中のファイルが見えます。CPU の種類が合えば、どの機械でも同じ中身で動きます。', host(), boxes('o', 24, 60, 110, 36, 0, 48, [['イメージの層', 'accent'], ['イメージの層', 'accent']]), line('ex', [[136, 104], [174, 104]], 'accent', true), wall('コンテナ'), box('app', 204, 82, 110, 44, 'アプリ', 'ok', '中では PID 1'), box('lim', 190, 140, 138, 34, '自分の / (ルート)', 'accent'), kernel()),
    step('Kubernetes では、3 人の手を渡る', 'kubelet は、CRI で containerd に頼みます。containerd はイメージを取って展開し、runc を呼びます。runc がカーネルに namespaces と cgroups を作らせ、その中でアプリを起動します。', host('ノード'), boxes('t', 24, 40, 110, 34, 0, 56, [['kubelet', 'accent'], ['containerd', 'accent'], ['runc', 'accent']]), line('h1', [[79, 74], [79, 94]], 'accent', true), line('h2', [[79, 130], [79, 150]], 'accent', true), line('h3', [[79, 186], [79, 212]], 'accent', true), wall('コンテナ'), box('app', 204, 82, 110, 44, 'アプリ', 'ok', '起動した'), line('up', [[259, 212], [259, 128]], 'ok', true), kernel('accent')),
    step('カーネルは、みんなで共有している', 'コンテナどうしは、ホストの同じカーネルを使います。軽い代わりに、自分のカーネルを持つ VM ほど強くは分けられません。信頼できないコードには、VM などのサンドボックスが勧められています。', host('ノード'), boxes('cc', 24, 74, 90, 60, 113, 0, [['コンテナ', 'ok', 'アプリ A'], ['コンテナ', 'ok', 'アプリ B'], ['コンテナ', 'warn', '怪しいコード']]), line('d0', [[69, 134], [69, 212]], 'plain'), line('d1', [[182, 134], [182, 212]], 'plain'), line('d2', [[295, 134], [295, 212]], 'warn'), kernel('accent')),
  ],
};
export default animation;
