// 証明書・ID トークン・ServiceAccount のトークンが、どれも「名前とグループ」になり、RBAC に渡る
import { box, boxes, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const api = (tone: Tone = 'accent') => box('api', 252, 96, 100, 52, 'API サーバー', tone, '確かめる');
const name = (who: string, group: string, tone: Tone = 'ok'): Part[] => [box('name', 190, 200, 162, 52, who, tone, group), line('nm', [[302, 148], [302, 198]], tone, true)];

const animation: StepAnimationData = {
  steps: [
    step('CA が、公開鍵の持ち主を保証する', '秘密鍵で署名したものは、対になる公開鍵で確かめられます。でも、その公開鍵がだれのものかは分かりません。そこで認証局 (CA) が署名した証明書で、持ち主を示します。', box('ca', 130, 14, 100, 44, 'CA', 'accent', '認証局'), box('sato', 8, 104, 96, 52, 'sato', 'plain', '秘密鍵を持つ'), box('cert', 126, 104, 108, 52, '証明書', 'ok', '公開鍵と名前'), line('sg', [[180, 58], [180, 102]], 'accent', true), label('sgl', 190, 80, '署名', 'accent', 'start'), line('own', [[124, 130], [106, 130]], 'ok')),
    step('証明書を出すと、名前とグループが決まる', 'sato さんが、TLS でつなぐときに証明書を出します。API サーバーは、信じている CA の署名かを確かめ、CN をユーザー名、O をグループとして読み取ります。', box('sato', 8, 96, 96, 52, 'sato', 'plain', 'kubectl'), api(), line('go', [[104, 122], [250, 122]], 'accent', true), label('gol', 178, 106, '証明書', 'accent'), name('sato', 'グループ dev')),
    step('OIDC なら、ID トークンで名乗る', '会社のログインなどを使うなら、ID プロバイダーでログインして ID トークンをもらいます。kubectl はそれを付けて送り、API サーバーが署名と期限を確かめ、名前を読み取ります。access token ではありません。', box('idp', 8, 8, 120, 44, 'ID プロバイダー', 'accent', 'ログイン'), line('lg', [[40, 94], [40, 54]], 'plain'), line('tk', [[76, 54], [76, 94]], 'ok', true), box('sato', 8, 96, 96, 52, 'sato', 'plain', 'kubectl'), api(), line('go', [[104, 122], [250, 122]], 'accent', true), label('gol', 178, 106, 'ID トークン', 'accent'), name('sato', 'グループ dev')),
    step('Pod は、ServiceAccount で名乗る', 'Pod の中のプログラムには、ServiceAccount のトークンがファイルとして渡されます。短い期限で、自動で新しくなります。名前には、名前空間と ServiceAccount の名前が入ります。', box('pod', 8, 96, 96, 52, 'Pod', 'plain', 'プログラム'), api(), line('go', [[104, 122], [250, 122]], 'accent', true), label('gol', 178, 106, 'トークン', 'accent'), name('app の robot', 'ServiceAccount')),
    step('名前とグループを見て、してよいかを決める', 'どの方法で名乗っても、認証の結果は名前とグループなどになります。認可の RBAC は、それを RoleBinding と照らします。確かめ方と、してよいことは、別々に決まります。', boxes('w', 8, 30, 104, 40, 0, 56, [['証明書'], ['ID トークン'], ['トークン']]), line('i0', [[112, 50], [128, 50], [128, 96], [142, 96]], 'plain'), line('i1', [[112, 106], [142, 106]], 'plain'), line('i2', [[112, 162], [128, 162], [128, 116], [142, 116]], 'plain'), box('name', 144, 80, 92, 52, '名前', 'ok', 'グループ'), line('rb', [[236, 106], [258, 106]], 'accent', true), box('rbac', 260, 80, 92, 52, 'RBAC', 'accent', 'してよいか'), line('y', [[290, 132], [290, 198]], 'ok'), box('yes', 252, 200, 100, 36, '許す', 'ok')),
  ],
};
export default animation;
