import Cat from './Cat'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer" id="start">
      <div className="container">
        <div className="cta">
          <div className="cta__copy">
            <h2 className="cta__title">
              Начни вести клиентов
              <br />
              вместе с Толиком
            </h2>
            <p className="cta__text">
              Бесплатно в бете. Без карты. Ставится на телефон в один тап.
            </p>
            <div className="cta__actions">
              <a className="btn btn--lime btn--lg" href="/login">
                Начать бесплатно <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--dark-outline btn--lg" href="#tech">
                Как это устроено
              </a>
            </div>
          </div>
          <div className="cta__cat">
            <Cat pose="motivation" float />
          </div>
        </div>

        <div className="footer__bottom">
          <div className="brand brand--footer">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="24" height="24">
                <circle cx="16" cy="16" r="15" fill="#E8A24A" />
                <ellipse cx="16" cy="19" rx="9" ry="8" fill="#F4B95E" />
                <path d="M7 11l4-5 5 4 5-4 4 5-3 3H10z" fill="#F4B95E" />
                <circle cx="12.5" cy="16" r="1.7" fill="#2a1c0c" />
                <circle cx="19.5" cy="16" r="1.7" fill="#2a1c0c" />
                <path d="M15 20h2l-1 1.4z" fill="#2a1c0c" />
              </svg>
            </span>
            <span className="brand__text">
              <b>ЖМИ</b>
              <i>кабинет тренера</i>
            </span>
          </div>

          <nav className="footer__links" aria-label="Подвал">
            <a href="#reactions">Реакции Толика</a>
            <a href="#motivation">Настроение</a>
            <a href="#cabinet">Кабинет</a>
            <a href="#tech">Технологии</a>
          </nav>

          <p className="footer__copy">
            © {YEAR} ЖМИ · Данные в РФ · Сделано на Yandex Cloud
          </p>
        </div>
      </div>
    </footer>
  )
}
