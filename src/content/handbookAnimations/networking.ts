// Service の名前で呼んだ通信が Pod に届くまで (type は ClusterIP、サービスプロキシは kube-proxy の場合)。IP は例
import { box, label, line, move, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const client = (tone: Tone = 'plain') => box('client', 5, 108, 72, 46, 'client', tone, 'Pod');
const web1 = (tone: Tone = 'plain') => box('web1', 266, 50, 90, 46, 'web-1', tone, '10.42.0.15');
const web2 = (tone: Tone = 'plain', s = '10.42.1.16') => box('web2', 266, 166, 90, 46, 'web-2', tone, s);
const slice = (tone: Tone = 'plain', s = 'Pod の IP の一覧') => box('slice', 112, 218, 124, 46, 'EndpointSlice', tone, s);
/** Service は、名前と IP の決まり。通信の通り道には置かない */
const svc = (y: number, tone: Tone = 'plain') => box('svc', 119, y, 110, 46, 'Service web', tone, '10.43.0.50');
const rule = (tone: Tone = 'accent') => box('rule', 119, 108, 110, 46, 'ノードの規則', tone, 'あて先を変える');
const CORE = box('dns', 119, 6, 110, 34, 'CoreDNS', 'accent');
const IN = [[77, 131], [117, 131]] as const;
const OUT1 = [[229, 124], [248, 124], [248, 73], [264, 73]] as const;
const OUT2 = [[229, 138], [248, 138], [248, 189], [264, 189]] as const;
const feed = (tone: Tone = 'dim'): Part[] => [line('f1', [[174, 52], [174, 106]], tone), line('f2', [[174, 218], [174, 156]], tone)];

const animation: StepAnimationData = {
  title: 'Service の名前で呼んで、Pod に届くまで',
  steps: [
    step('Pod の IP は、あてにできない', 'web の Pod が 2 つあり、それぞれに IP が付いています。でも Pod は作り直されると別の IP になります。client が Pod の IP を覚えていても、いつか届かなくなります。', client('accent'), web1(), web2('warn'), line('direct1', [[77, 124], [170, 124], [170, 73], [264, 73]], 'dim'), line('direct2', [[77, 138], [170, 138], [170, 189], [264, 189]], 'warn'), label('q', 220, 206, 'いつか変わる', 'warn')),
    step('Service が、変わらない名前と IP を持つ', 'Service は、selector (app=web) に合う Pod の集まりに、変わらない名前 web と仮想の IP を与えます。合う Pod の IP は、EndpointSlice という一覧に書き出されます。', client(), svc(108, 'accent'), web1('ok'), web2('ok'), line('s1', OUT1, 'ok'), line('s2', OUT2, 'ok'), slice('accent'), label('sel', 311, 131, 'app=web', 'ok')),
    step('まず、名前から IP を引く', 'client が web を呼びます。まずクラスタの DNS (k3s では CoreDNS) に IP を聞くと、Service の IP が返ります。Pod の IP ではありません。Pod が入れ替わっても、この答えは同じです。', client('accent'), CORE, svc(108), web1('dim'), web2('dim'), line('ask', [[41, 108], [41, 23], [117, 23]], 'accent', true), label('askl', 50, 60, 'web の IP は?', 'accent', 'start'), move('ans', [[174, 56], [60, 86]], '10.43.0.50', 'ok', 4)),
    step('ノードの規則が、あて先を Pod に変える', 'Service は、通信が通る機械ではありません。kube-proxy が各ノードに用意した規則が、Service の IP あての通信を捕まえ、あて先を Pod のどれか 1 つに変えます。ここでは web-1 に届きました。', client(), svc(6, 'dim'), slice('dim'), feed(), line('in', IN, 'accent', true), line('out1', OUT1, 'accent', true), rule(), web1('ok'), web2(), label('from', 5, 172, '10.43.0.50 あて', 'accent', 'start'), label('to', 256, 38, 'web-1 あて', 'ok', 'start')),
    step('Pod が入れ替わっても、呼び方は同じ', 'web-2 が消えて、別の IP を持つ web-3 ができました。EndpointSlice の一覧が変わり、kube-proxy がそれを見て規則も直します。client は同じ名前 web を呼ぶだけで届きます。', client(), svc(6, 'dim'), slice('accent', '一覧が変わる'), line('f1', [[174, 52], [174, 106]], 'dim'), line('f2', [[174, 218], [174, 156]], 'accent', true), line('in', IN, 'accent', true), line('out2', OUT2, 'accent', true), rule(), web1(), box('web3', 266, 166, 90, 46, 'web-3', 'ok', '10.42.1.23'), label('new', 311, 226, '新しい Pod', 'ok')),
  ],
};
export default animation;
