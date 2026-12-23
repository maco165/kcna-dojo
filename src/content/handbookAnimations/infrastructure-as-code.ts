// 設定 (書いたもの)・状態 (覚えているもの)・実物の 3 つを、plan と apply がつなぐ。例はイメージとコンテナ
import { box, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const cols: Part[] = [label('h0', 58, 18, '設定'), label('h1', 180, 18, '状態 (state)'), label('h2', 302, 18, '実物')];
const col = (id: string, i: number, a?: Tone, b?: Tone, s?: string): Part[] => [...(a ? [box(`${id}a`, 8 + i * 122, 34, 100, 40, 'イメージ', a)] : []), ...(b ? [box(`${id}b`, 8 + i * 122, 86, 100, 44, 'コンテナ', b, s)] : [])];
const tool = (t: string, s: string, tone: Tone = 'accent') => box('tool', 80, 194, 200, 48, t, tone, s);

const animation: StepAnimationData = {
  steps: [
    step('ほしい形を、ファイルに書く', 'nginx のイメージと、それを使うコンテナがほしい、と設定ファイルに書きます。作る手順は書きません。実物はまだ何もありません。ファイルなので、Git で版を残して見直せます。', cols, col('c', 0, 'accent', 'accent', '再起動する'), label('n1', 180, 82, 'まだ空', 'dim'), label('n', 302, 82, 'まだ無い', 'dim')),
    step('plan で、何が起きるかを先に見る', 'terraform plan は、設定と今の状態を比べ、何を作り・変え・消すかを計画として出します。ここでは 2 つ作る計画です。plan だけでは、実物は変わりません。', cols, col('c', 0, 'accent', 'accent', '再起動する'), label('n1', 180, 82, 'まだ空', 'dim'), label('n', 302, 82, 'まだ無い', 'dim'), tool('plan', '2 つ作る'), line('p1', [[58, 130], [58, 218], [78, 218]], 'accent', true), line('p0', [[180, 96], [180, 192]], 'accent', true)),
    step('apply が、順番を守って作る', '承認して apply すると、実物を作ります。コンテナはイメージを参照しているので、イメージが先です。順番は書かなくても、参照から決まります。作ったものは状態に記録します。', cols, col('c', 0, 'plain', 'plain', '再起動する'), col('s', 1, 'ok', 'ok', '再起動する'), col('r', 2, 'ok', 'ok', '再起動する'), tool('apply', 'イメージ → コンテナ'), line('mk', [[280, 218], [302, 218], [302, 132]], 'ok', true), line('rec', [[180, 192], [180, 132]], 'ok', true)),
    step('手で変えると、次の plan で見つかる', 'だれかが実物の設定を手で変えると、ずれが出ます。次の plan は、先に実物を見て状態を合わせ、設定との違いを出します。ただし、plan を走らせるまでは気づきません。', cols, col('c', 0, 'plain', 'accent', '再起動する'), col('s', 1, 'plain', 'plain', '再起動しない'), col('r', 2, 'plain', 'warn', '再起動しない'), tool('plan', '再起動する に戻す計画'), line('p1', [[58, 130], [58, 218], [78, 218]], 'accent', true), line('p2', [[302, 130], [302, 218], [282, 218]], 'warn', true)),
    step('Kubernetes は、見張り続けて直す', 'Kubernetes のマニフェストも、ほしい形を書くのは同じです。違うのは直し方です。コントローラーは、今の状態を見張り続け、ずれれば自分で直します。plan を待ちません。', label('h0', 58, 18, 'spec'), label('h2', 302, 18, '今の状態'), box('ca', 8, 34, 100, 44, 'ほしい形', 'accent', 'Pod 2 つ'), box('ra', 252, 34, 100, 44, 'Pod 1 つ', 'warn', '足りない'), tool('コントローラー', '見張り続ける'), line('p1', [[58, 78], [58, 218], [78, 218]], 'accent', true), line('p2', [[322, 78], [322, 226], [282, 226]], 'warn', true), line('fix', [[280, 208], [286, 208], [286, 80]], 'ok', true)),
  ],
};
export default animation;
