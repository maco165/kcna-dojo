// シェルで cat を打ってから、カーネルに頼んで動くまで
import { box, boxes, frame, label, line, step, type Part, type StepAnimationData } from '../../lib/animation';

const land: Part[] = [frame('user', 8, 8, 344, 142), label('ul', 18, 22, 'ユーザー空間', 'dim', 'start'), frame('kern', 8, 184, 344, 78), label('kl', 18, 198, 'カーネル', 'dim', 'start')];

const animation: StepAnimationData = {
  steps: [
    step('アプリとカーネルは、いる場所が違う', 'シェルも Web サーバーも kubelet も、ユーザー空間で動くプログラムです。CPU・メモリ・ディスクなどの資源は、カーネルが受け持ちます。アプリは、割り当ててもらった分を使い、読み書きはカーネルに頼みます。', land, boxes('u', 24, 60, 98, 44, 107, 0, [['シェル'], ['Web サーバー'], ['kubelet']]), boxes('k', 24, 214, 98, 36, 107, 0, [['CPU', 'accent'], ['メモリ', 'accent'], ['ディスク', 'accent']])),
    step('ファイルを読むときは、カーネルに頼む', 'cat がファイルを読むときは、open や read というシステムコールでカーネルに頼みます。カーネルがディスクから読み、中身を返します。アプリとカーネルの間の、基本の接続口です。', land, box('cat', 130, 60, 100, 44, 'cat', 'accent', 'PID 210'), line('sc', [[155, 104], [155, 212]], 'accent', true), label('scl', 146, 167, 'open・read', 'accent', 'end'), line('ret', [[205, 212], [205, 106]], 'ok', true), label('retl', 214, 167, '中身', 'ok', 'start'), box('kd', 130, 214, 100, 36, 'ディスク', 'accent')),
    step('新しいプロセスは、複製から始まる', 'シェルで cat と打つと、シェルはまず fork で自分の複製を作ります。複製には新しい番号 (PID) が付きます。だから、プロセスは親から子へつながる木になります。', land, box('sh', 24, 60, 110, 44, 'シェル', 'plain', 'PID 200'), box('cat', 226, 60, 110, 44, 'シェルの複製', 'accent', 'PID 210'), line('fk', [[134, 82], [224, 82]], 'accent', true), label('fkl', 180, 68, 'fork', 'accent')),
    step('中身を、動かしたいプログラムに替える', '続いて、複製が execve で自分の中身を cat に置き換えます。番号 (PID) は同じまま、動くプログラムだけが変わります。これで、シェルの子として cat が動き出しました。', land, box('sh', 24, 60, 110, 44, 'シェル', 'plain', 'PID 200'), box('cat', 226, 60, 110, 44, 'cat', 'ok', 'PID 210'), line('fk', [[134, 82], [224, 82]], 'dim'), label('ex', 281, 122, 'execve で交代', 'ok')),
    step('/proc で、カーネルの中が見える', '/proc は、ディスクには無いファイルの集まりです。/proc/210/status を読むと、カーネルがその場で、プロセスの今の状態を返します。ps のような道具も、ここを読んでいます。', land, box('sh', 24, 60, 110, 44, 'ps', 'accent'), box('cat', 226, 60, 110, 44, 'cat', 'plain', 'PID 210'), line('rd', [[79, 104], [79, 212]], 'accent', true), box('pr', 24, 214, 190, 36, '/proc/210/status', 'accent'), box('kt', 226, 214, 110, 36, 'プロセスの表')),
    step('コンテナの正体も、ここで分かる', '/proc/<PID>/ns には、そのプロセスの見える範囲 (namespaces) が並びます。コンテナの中のプロセスも、カーネルから見ればふつうのプロセスで、主に違うのは、指す namespace と cgroup です。', land, frame('ct', 206, 34, 138, 104), label('ctl', 275, 48, 'コンテナ', 'ok'), box('sh', 24, 60, 110, 44, 'シェル', 'plain', 'ホストの範囲'), box('cat', 220, 60, 110, 44, 'アプリ', 'ok', '自分の範囲'), line('a', [[79, 212], [79, 106]], 'dim'), line('b', [[275, 212], [275, 106]], 'ok'), box('kt', 24, 214, 306, 36, '同じ 1 つのカーネル', 'accent')),
  ],
};
export default animation;
