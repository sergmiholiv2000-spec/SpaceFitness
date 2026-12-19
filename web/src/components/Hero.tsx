import Cat from './Cat'

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="pill">
            <span className="pill__dot" aria-hidden="true" />
            Только для тренеров • Бета бесплатно
          </span>

          <h1 className="hero__title">
            Твой кабинет,
            <br />
            где клиентов
            <br />
            ведёт{' '}
            <span className="hl">кот-качок</span>
          </h1>

          <p className="hero__lead">
            «ЖМИ» — рабочее место персонального тренера. Клиенты, программы,
            тренировки, прогресс и чат в одном месте. А следит за порядком кот
            Толик — он комментирует, подбадривает и беззлобно стебёт, когда
            кто-то прогулял.
          </p>

          <div className="hero__cta">
            <a className="btn btn--lime btn--lg" href="#cabinet">
              Начать бесплатно <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn--ghost btn--lg" href="#reactions">
              Посмотреть демо
            </a>
          </div>

          <p className="hero__note">
            Без карты · Данные в РФ · Устанавливается на телефон (PWA)
          </p>
        </div>

        <div className="hero__stage">
          <div className="cat-card">
            <div className="cat-card__top">
              <span className="cat-card__status">
                <span className="cat-card__dot" aria-hidden="true" />
                Толик на связи
              </span>
            </div>

            <div className="cat-card__bubble">
              О, пришёл! Ну что, покажем, кто тут главный тренер? 💪
            </div>

            <Cat pose="greet" className="cat-card__cat" />
          </div>
        </div>
      </div>
    </section>
  )
}
