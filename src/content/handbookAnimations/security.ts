// 要求が 認証 → 認可 → アドミッション の順に通る。RBAC で権限を与え、Pod Security Admission で Pod を断る
import { box, boxes, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

/** 関所。i 番目まで通り、now が今の関所 */
const tone = (i: number, now: number, bad: boolean): Tone => (i < now ? 'ok' : i > now ? 'dim' : bad ? 'warn' : 'accent');
const gates = (now: number, bad = false, read = false): Part[] => [
  ...boxes('g', 86, 100, 80, 48, 88, 0, [['認証', tone(0, now, bad), 'だれか'], ['認可', tone(1, now, bad), 'してよいか']]),
  box('g2', 262, 100, 94, 48, 'アドミッション', read ? 'dim' : tone(2, now, bad), '中身は'),
];
const who = (s: string) => box('who', 4, 100, 64, 48, 'sato', 'plain', s);
const path = (to: number, tone: Tone = 'accent'): Part[] => [line('p', [[36, 98], [36, 74], [126 + to * 90, 74], [126 + to * 90, 98]], tone, true)];

const animation: StepAnimationData = {
  steps: [
    step('まず、だれからの要求かを確かめる', 'sato さんが Pod の一覧を頼みました。API サーバーは、最初に認証で、証明書やトークンから「だれか」を確かめます。ここではまだ、何をしてよいかは見ていません。', who('一覧'), path(0), gates(0)),
    step('次に、してよいかを確かめる', '続く認可では、その操作が許されているかを見ます。RBAC に「拒否」のルールはありません。許す権限が 1 つも無ければ、403 で断られます。sato さんには、まだ権限がありません。', who('一覧'), path(1, 'warn'), gates(1, true), label('r', 216, 172, '403', 'warn')),
    step('RoleBinding が、人と権限を結ぶ', 'Role には「Pod を読む」のような権限だけを書き、だれのものかは書きません。RoleBinding が人と Role を結ぶと、その名前空間の中だけで権限が付き、要求が通ります。', who('一覧'), path(1, 'ok'), gates(2, false, true), label('r', 216, 172, '通る', 'ok'), box('rb', 118, 204, 110, 48, 'RoleBinding', 'accent', '結ぶ'), box('role', 264, 204, 90, 48, 'Role', 'accent', 'Pod を読む'), line('b1', [[116, 228], [36, 228], [36, 150]], 'accent'), line('b2', [[228, 228], [262, 228]], 'accent')),
    step('作る要求は、中身も調べられる', '作る・変える・消す要求は、続けてアドミッションを通ります。restricted を守らせた名前空間に、特権のある Pod を作ろうとすると、権限のある人でも断られます。', who('作る'), path(2, 'warn'), gates(2, true), label('r', 306, 172, '断る', 'warn'), box('pod', 206, 204, 148, 48, '特権のある Pod', 'warn', 'restricted に違反')),
    step('Pod の側でも、できることを絞る', 'securityContext で、root でないユーザーで動かし、親のプロセスより強い権限を得られないようにします。そのほかの決まりも守れば restricted を満たし、受け入れられます。', who('作る'), path(2, 'ok'), gates(3), label('r', 306, 172, '通る', 'ok'), box('pod', 206, 204, 148, 48, '絞った Pod', 'ok', 'root でない')),
  ],
};
export default animation;
