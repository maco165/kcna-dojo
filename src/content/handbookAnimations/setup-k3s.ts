// マシンの用意から、k3s を入れ、kubectl をつなぎ、試して、消すまで
import { box, frame, label, line, move, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const M: Part[] = [frame('m', 6, 64, 348, 200), label('ml', 16, 78, 'Linux のマシン', 'dim', 'start')];
const k3s = (tone: Tone, s: string) => box('k3s', 200, 98, 140, 48, 'k3s server', tone, s);
const kubectl = (tone: Tone, s: string) => box('ctl', 16, 98, 130, 48, 'kubectl', tone, s);
const copy = (tone: Tone, s: string) => box('mine', 16, 200, 130, 48, '~/.kube/k3s.yaml', tone, s);
const READ = line('read', [[44, 198], [44, 148]], 'accent', true);
const ASK = line('ask', [[146, 112], [198, 112]], 'accent', true);

const animation: StepAnimationData = {
  steps: [
    step('Linux のマシンを 1 台用意', '2 コア・メモリ 2 GB 以上が目安です。家の中など、インターネットから直接届かないマシンを使ってください。このマシンが、そのまま 1 台だけのクラスターになります。', label('net', 180, 30, 'インターネットから直接届かない所で', 'dim'), M, box('cpu', 40, 130, 130, 56, 'CPU', 'accent', '2 コア以上'), box('mem', 190, 130, 130, 56, 'メモリ', 'accent', '2 GB 以上')),
    step('1 行で、k3s が入る', 'curl で始まる 1 行を打つと、k3s が入って動き出します。kubectl も一緒に入ります。サービスとして動くので、マシンを再起動しても自動で立ち上がります。', box('src', 200, 8, 140, 34, 'get.k3s.io', 'accent'), M, k3s('ok', 'サービスで動く'), kubectl('ok', '一緒に入る'), line('dl', [[270, 42], [270, 96]], 'accent', true)),
    step('接続の情報を、自分用に写す', '接続の情報は /etc/rancher/k3s/k3s.yaml にあり、ふだんは root しか読めません。自分用に写し、KUBECONFIG で場所を教えます。何でもできる鍵なので、人に渡さないでください。', M, k3s('plain', '動いている'), kubectl('accent', '写しを読む'), copy('accent', '自分用の写し'), READ, box('orig', 200, 200, 140, 48, 'k3s.yaml', 'plain', 'root だけが読める'), move('cp', [[270, 174], [108, 174]], '写し', 'ok')),
    step('Ready なら、準備完了', 'kubectl get nodes と打ちます。kubectl は、写しに書かれた接続先の k3s に聞きます。STATUS が Ready なら、このノードで Pod を動かせます。', M, k3s('accent', '答える'), kubectl('accent', 'get nodes'), copy('dim', '接続の情報'), READ, ASK, line('ans', [[200, 134], [148, 134]], 'ok', true), box('node', 200, 200, 140, 48, 'node1', 'ok', 'このマシン: Ready')),
    step('練習は、名前空間の中で', '練習用の名前空間 try-kcna を作り、その中で試します。終わったら kubectl delete namespace try-kcna と打てば、中に作ったものもまとめて消えます。', M, k3s('plain', '動いている'), kubectl('accent', '作る・消す'), copy('dim', '接続の情報'), READ, ASK, frame('ns', 192, 164, 156, 94), label('nsl', 200, 178, 'try-kcna', 'dim', 'start'), box('pod', 204, 196, 132, 48, 'Pod', 'ok', 'nginx'), line('mk', [[290, 146], [290, 194]], 'accent', true)),
    step('いらなくなったら、消す', 'k3s-uninstall.sh を打つと、k3s も、クラスターの中のデータも消えます。写した ~/.kube/k3s.yaml と、~/.bashrc に足した 1 行は残るので、自分で消します。', M, k3s('warn', 'データごと消える'), copy('plain', '残る'), box('rc', 200, 200, 140, 48, '~/.bashrc', 'plain', '足した 1 行が残る')),
  ],
};
export default animation;
