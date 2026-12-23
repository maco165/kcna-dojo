// イメージが作られ、レジストリを通り、ノードでコンテナになるまで
import { box, boxes, frame, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const LAYERS = ['FROM node', 'COPY package*.json', 'RUN npm ci', 'COPY . .'];
/** 層は下から積む。from から後ろを tone にする */
const layers = (n: number, tone: Tone = 'accent', from = n - 1): Part[] => LAYERS.slice(0, n).map((t, i) => box(`y${i}`, 184, 186 - i * 42, 160, 36, t, i >= from ? tone : 'plain'));
const ship = (...now: string[]): Part[] => {
  const t = (id: string): Tone => (now.includes(id) ? 'accent' : 'plain');
  return [box('img', 8, 20, 92, 44, 'イメージ', t('img'), 'web:1.4'), box('reg', 132, 20, 96, 44, 'レジストリ', t('reg')), frame('node', 8, 104, 344, 156), label('nodel', 18, 118, 'ノード', 'dim', 'start'), box('kubelet', 20, 140, 84, 40, 'kubelet', t('kubelet')), box('cd', 146, 140, 96, 40, 'containerd', t('cd'))];
};

const animation: StepAnimationData = {
  steps: [
    step('VM は OS ごと、コンテナはアプリだけ', '仮想マシンは、1 台ごとに OS を丸ごと持ちます。コンテナは、ホストの OS のカーネルを共有し、アプリと要るものだけを持ちます。そのため軽く、すぐに起動できます。', label('vl', 88, 18, '仮想マシン'), boxes('va', 12, 36, 72, 40, 80, 0, [['アプリ', 'ok'], ['アプリ', 'ok']]), boxes('vo', 12, 82, 72, 40, 80, 0, [['OS', 'warn'], ['OS', 'warn']]), box('vh', 12, 128, 152, 40, 'ハイパーバイザー'), box('vm', 12, 174, 152, 40, '機械', 'dim'), label('cl', 272, 18, 'コンテナ'), boxes('ca', 196, 82, 72, 40, 80, 0, [['アプリ', 'ok'], ['アプリ', 'ok']]), box('co', 196, 128, 152, 40, 'OS は 1 つを共有', 'accent'), box('cm', 196, 174, 152, 40, '機械', 'dim')),
    step('Dockerfile の命令が、層になって積み重なる', 'イメージは Dockerfile から作ります。土台を選び、ファイルを写し、コマンドを流す。命令ごとの変更が、前の層の上に層として積み重なり、全部でイメージになります。', box('df', 12, 102, 116, 44, 'Dockerfile', 'accent'), line('b', [[128, 124], [180, 124]], 'accent', true), layers(4, 'ok', 0)),
    step('変えた層から上だけを、作り直す', 'アプリのコードだけを直しました。変わったのはいちばん上の COPY の層だけなので、下の 3 層はキャッシュを使い回します。よく変わるものを後に書くと、ビルドが速くなります。', box('df', 12, 102, 116, 44, 'Dockerfile', 'dim'), layers(4, 'accent', 3), label('re', 170, 78, '作り直す', 'accent', 'end'), label('ca', 170, 166, 'キャッシュ', 'dim', 'end')),
    step('イメージを、レジストリに置く', '出来たイメージはレジストリに送り、どのノードからも取れるようにします。タグ (web:1.4) は、あとで別の中身を指すこともあります。中身で決まるダイジェストなら、変わりません。', ship('img', 'reg'), line('push', [[100, 42], [130, 42]], 'accent', true), box('dig', 252, 20, 100, 44, 'ダイジェスト', 'ok', 'sha256:…')),
    step('kubelet が、ランタイムに頼んで動かす', 'ノードの kubelet は、CRI という接続口で containerd などのランタイムに頼みます。ランタイムは、手元に無いイメージをレジストリから取り、コンテナを動かします。', ship('kubelet', 'cd'), line('cri', [[104, 160], [144, 160]], 'accent', true), label('cril', 124, 196, 'CRI', 'accent'), line('pull', [[194, 64], [194, 138]], 'accent', true), box('run', 262, 134, 82, 52, 'コンテナ', 'ok', '実行中'), line('st', [[242, 160], [260, 160]], 'ok')),
  ],
};
export default animation;
