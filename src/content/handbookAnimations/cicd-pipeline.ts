// コミットが CI を通り、イメージになり、GitOps のエージェントがクラスタに合わせるまで
import { box, boxes, frame, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const ci = (...t: Tone[]): Part[] => [frame('ci', 98, 18, 254, 76), label('cil', 108, 32, 'CI', 'dim', 'start'), ...boxes('j', 106, 46, 76, 38, 81, 0, (['テスト', 'ビルド', '署名'] as const).map((n, i) => [n, t[i] ?? 'dim'] as const))];
const code = (tone: Tone = 'plain') => box('code', 8, 40, 74, 44, 'コード', tone, 'push');
const reg = (tone: Tone = 'plain') => box('reg', 240, 124, 112, 44, 'レジストリ', tone, 'sha256:…');
const git = (tone: Tone = 'plain', s = 'マニフェスト') => box('git', 8, 124, 112, 44, 'Git', tone, s);
const cluster = (agent: Tone, pod: Tone, v: string): Part[] => [frame('cl', 8, 196, 344, 66), label('cll', 344, 210, 'クラスタ', 'dim', 'end'), box('ag', 18, 212, 116, 40, 'エージェント', agent), box('pod', 190, 212, 86, 40, 'Pod', pod, v)];
const go = line('go', [[82, 62], [104, 62]], 'accent', true);

const animation: StepAnimationData = {
  steps: [
    step('コードを push すると、CI が動き出す', 'コードを push したことをきっかけに、CI が自動で動きます。まずテストです。落ちたら、その先のビルドにも公開にも進みません。壊れたものが、先へ流れないようにします。', code('accent'), go, ci('accent')),
    step('テストが通ったら、イメージを作って置く', 'テストが通ったら、コンテナのイメージを作ってレジストリに置き、署名も付けます。イメージの中身から決まるダイジェスト (sha256:…) で指せば、ここで作ったものと同じ中身を動かせます。', code(), go, ci('ok', 'ok', 'ok'), reg('accent'), line('up', [[306, 94], [306, 122]], 'accent', true)),
    step('Git のマニフェストを、新しい版に書き換える', 'GitOps では、クラスタに直接は触りません。「この版を動かしたい」というマニフェストを Git で書き換えます。だれが、いつ、何を変えたかが残り、見直してから取り込めます。', code('dim'), ci('dim', 'dim', 'dim'), git('accent', 'v1 → v2'), reg(), line('ref', [[238, 146], [122, 146]], 'accent', true), label('refl', 180, 132, '版を書く', 'accent'), cluster('plain', 'plain', 'v1')),
    step('エージェントが、Git に合わせる', 'クラスタの中のエージェント (Flux や、自動同期を入れた Argo CD) が、Git を見に行きます。違いを見つけると、クラスタを Git の形に合わせます。CI に、クラスタへの書き込みの権限を渡さずに済みます。', code('dim'), ci('dim', 'dim', 'dim'), git('accent', 'v2'), reg(), line('pull', [[64, 168], [64, 210]], 'accent', true), line('ap', [[134, 232], [188, 232]], 'ok', true), cluster('accent', 'ok', 'v1 → v2')),
    step('戻すときも、Git から', 'v2 に問題があれば、Git の変更を取り消します。自動同期なら、エージェントがまた違いに気づき、クラスタの Pod を v1 に戻します。何が動いているべきかは、いつも Git を見れば分かります。', code('dim'), ci('dim', 'dim', 'dim'), git('accent', 'v2 → v1'), reg('dim'), line('pull', [[64, 168], [64, 210]], 'accent', true), line('ap', [[134, 232], [188, 232]], 'ok', true), cluster('accent', 'ok', 'v2 → v1')),
  ],
};
export default animation;
