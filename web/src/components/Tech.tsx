const STACK = [
  {
    id: 'frontend',
    icon: '⚛️',
    title: 'Фронтенд',
    text: 'Vite + React + TypeScript. PWA: ставится на телефон, работает как нативное приложение.',
    tags: ['Vite', 'React', 'TypeScript', 'PWA'],
  },
  {
    id: 'api',
    icon: '🛰️',
    title: 'API',
    text: 'API Gateway + Cloud Functions на TypeScript. Serverless: платишь только за вызовы.',
    tags: ['API Gateway', 'Cloud Functions'],
  },
  {
    id: 'data',
    icon: '🗄️',
    title: 'Данные',
    text: 'YDB для клиентов, программ, тренировок и чата. Object Storage — картинки и реакции Толика.',
    tags: ['YDB', 'Object Storage'],
  },
  {
    id: 'deploy',
    icon: '🚀',
    title: 'Деплой',
    text: 'Всё в Yandex Cloud, Terraform/IaC для инфраструктуры. Данные хранятся в РФ.',
    tags: ['Yandex Cloud', 'Terraform'],
  },
]

export default function Tech() {
  return (
    <section className="section tech" id="tech">
      <div className="container">
        <p className="eyebrow">Технологии</p>
        <h2 className="section__title">
          Полностью на сервисах Яндекс Cloud
        </h2>
        <p className="section__lead">
          От кнопки до базы — стек собран из сервисов Яндекса. Никаких внешних
          зависимостей для хранения данных.
        </p>

        <div className="tech__grid">
          {STACK.map((s) => (
            <article className="tcard" key={s.id}>
              <span className="tcard__icon" aria-hidden="true">
                {s.icon}
              </span>
              <h3 className="tcard__title">{s.title}</h3>
              <p className="tcard__text">{s.text}</p>
              <div className="tcard__tags">
                {s.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
