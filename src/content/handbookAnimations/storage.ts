// コンテナのファイル・emptyDir・PV の寿命の違いと、PVC から PV が用意されるまで
import { box, frame, label, line, step, type Part, type StepAnimationData, type Tone } from '../../lib/animation';

const pod = (name: string, tone: Tone = 'plain'): Part[] => [frame('podf', 20, 34, 130, 116), label('podl', 85, 48, name, tone)];

const animation: StepAnimationData = {
  steps: [
    step('コンテナの中のファイルは、落ちると消える', 'コンテナの中に書いたファイルは一時的なものです。コンテナが落ちると、kubelet がきれいな状態で起動し直すので、書いたファイルは失われます。', pod('Pod'), box('c', 32, 64, 106, 34, 'コンテナ', 'warn'), box('f', 32, 106, 106, 34, 'ファイル', 'warn'), line('re', [[152, 81], [212, 81]], 'accent', true), frame('podf2', 216, 34, 130, 116), label('podl2', 281, 48, '起動し直した後'), box('c2', 228, 64, 106, 34, 'コンテナ', 'ok'), label('none', 281, 123, 'ファイルは無い', 'warn')),
    step('emptyDir は、Pod がある間だけ残る', 'Pod に emptyDir のボリュームを付けると、コンテナが落ちてもファイルが残ります。Pod の中のコンテナどうしでも共有できます。ただし、Pod がノードから消えると中身も消えます。', pod('Pod'), box('c', 32, 64, 106, 34, 'コンテナ', 'accent'), box('e', 32, 106, 106, 34, 'emptyDir', 'ok'), label('n1', 170, 110, 'コンテナが落ちても残る', 'ok', 'start'), label('n2', 170, 134, 'Pod と一緒に消える', 'warn', 'start')),
    step('もっと長く残すなら、PVC で頼む', 'Pod より長く残すデータには、Pod とは別の置き場所が要ります。使う人は「1GiB を読み書きしたい」という要求を PVC に書きます。どの機械のどのディスクかは書きません。', pod('Pod', 'dim'), box('c', 32, 64, 106, 34, 'コンテナ', 'dim'), box('pvc', 32, 184, 106, 48, 'PVC', 'accent', '1GiB ほしい')),
    step('StorageClass が、合う PV を用意する', 'PVC で StorageClass を指すと、要求に合う PV (実際の置き場所) が自動で作られ、PVC と 1 対 1 で結び付きます。Pod が使い始めるまで、作るのを待つ設定もあります。', pod('Pod', 'dim'), box('c', 32, 64, 106, 34, 'コンテナ', 'dim'), box('pvc', 32, 184, 106, 48, 'PVC', 'accent', '1GiB ほしい'), box('sc', 226, 92, 116, 40, 'StorageClass', 'accent'), line('ask', [[138, 196], [180, 196], [180, 112], [224, 112]], 'accent', true), line('mk', [[284, 132], [284, 182]], 'accent', true), box('pv', 226, 184, 116, 48, 'PV', 'ok', '実際の置き場所'), line('bind', [[138, 216], [224, 216]], 'ok')),
    step('Pod が入れ替わっても、データは残る', 'Pod は PVC の名前を指してボリュームを使います。Pod が消えて新しい Pod になっても、同じ PVC を指せば、同じ PV の同じデータが見えます。', pod('新しい Pod', 'ok'), box('c', 32, 64, 106, 34, 'コンテナ', 'ok'), box('pvc', 32, 184, 106, 48, 'PVC', 'accent', '同じ名前'), box('old', 226, 52, 116, 40, '前の Pod', 'warn', '消えた'), box('pv', 226, 184, 116, 48, 'PV', 'ok', 'データは残る'), line('use', [[85, 98], [85, 182]], 'accent', true), line('bind', [[138, 216], [224, 216]], 'ok')),
    step('PVC を消したときは、決まりに従う', 'PVC を消すと (使う Pod があれば、それが消えた後に)、PV は再利用ポリシーに従います。StorageClass に何も書かなければ Delete で、PV もデータも消えます。残したいデータには Retain を選びます。', box('pvc', 32, 111, 106, 48, 'PVC', 'warn', '消した'), box('del', 226, 52, 116, 48, 'Delete', 'warn', 'データも消える'), box('ret', 226, 170, 116, 48, 'Retain', 'ok', 'PV が残る'), line('d', [[138, 125], [180, 125], [180, 76], [224, 76]], 'warn'), line('r', [[138, 145], [180, 145], [180, 194], [224, 194]], 'ok')),
  ],
};
export default animation;
