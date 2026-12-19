type CatPose =
  | 'greet'
  | 'victory'
  | 'skip'
  | 'phone'
  | 'record'
  | 'sleep'
  | 'progress'
  | 'motivation'

const SRC: Record<CatPose, string> = {
  greet: '/cats/cat-greet.png',
  victory: '/cats/cat-victory.png',
  skip: '/cats/cat-skip.png',
  phone: '/cats/cat-phone.png',
  record: '/cats/cat-record.png',
  sleep: '/cats/cat-sleep.png',
  progress: '/cats/cat-progress.png',
  motivation: '/cats/cat-motivation.png',
}

const ALT: Record<CatPose, string> = {
  greet: 'Кот-качок Толик приветствует и держит гантель',
  victory: 'Кот-качок Толик празднует победу с медалью и конфетти',
  skip: 'Кот-качок Толик уронил гантель и смотрит укоризненно',
  phone: 'Кот-качок Толик выкатывает табличку «А позвонить?»',
  record: 'Кот-качок Толик рвёт майку от восторга — новый рекорд',
  sleep: 'Кот-качок Толик спит на скамье в пустой день',
  progress: 'Кот-качок Толик качается на фоне растущей стрелки прогресса',
  motivation: 'Кот-качок Толик улыбается и показывает лайк вверх',
}

type Props = {
  pose: CatPose
  className?: string
  /** Floating idle animation */
  float?: boolean
  /** Replay entrance animation whenever this key changes */
  animateKey?: string | number
  width?: number
}

export default function Cat({
  pose,
  className = '',
  float = false,
  animateKey,
  width,
}: Props) {
  return (
    <img
      // key перезапускает входную анимацию при смене animateKey
      key={animateKey}
      src={SRC[pose]}
      alt={ALT[pose]}
      width={width}
      draggable={false}
      className={[
        'cat',
        float ? 'cat--float' : '',
        animateKey !== undefined ? 'cat--in' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  )
}

export type { CatPose }
