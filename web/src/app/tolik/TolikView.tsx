import Cat from '../../components/Cat'
import { useTolik } from './TolikProvider'
import { MOOD_TEXT } from '@zhmi/core'

/**
 * Рендерер Толика: показывает текущее намерение мозга.
 * Сейчас — PNG-поза + реплика + эффекты. Позже сюда подключается Live2D/3D
 * через RendererAdapter, не меняя логику мозга.
 */
export function TolikView({
  showBubble = true,
  width,
  className = '',
}: {
  showBubble?: boolean
  width?: number
  className?: string
}) {
  const { intent } = useTolik()

  return (
    <div className={`tolik ${className}`}>
      <div className="tolik__stage">
        <Cat pose={intent.pose} animateKey={intent.trigger} width={width} float />
        {intent.fx?.includes('confetti') && (
          <span className="tolik__fx tolik__fx--confetti" aria-hidden="true">
            🎉
          </span>
        )}
        {intent.fx?.includes('sparkle') && (
          <span className="tolik__fx tolik__fx--sparkle" aria-hidden="true">
            ✨
          </span>
        )}
        {intent.fx?.includes('zzz') && (
          <span className="tolik__fx tolik__fx--zzz" aria-hidden="true">
            💤
          </span>
        )}
      </div>
      {showBubble && (intent.line || intent.title) && (
        <div className="tolik__bubble" aria-live="polite">
          {intent.line && <p className="tolik__line">{intent.line}</p>}
          <span className="tolik__mood">{MOOD_TEXT[intent.mood]}</span>
        </div>
      )}
    </div>
  )
}
