import { site } from '../content/site'

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{site.teamName}</p>
          <h1 id="hero-title">{site.headline}</h1>
          <p className="hero-sub">{site.subtitle}</p>
          <a className="btn primary" href="#product">
            Explore OptiCore
          </a>
        </div>
        <div className="hero-frame">
          {site.heroCadImage ? (
            <img
              src={site.heroCadImage}
              alt="Closed three-quarter CAD render of the OptiCore display enclosure."
            />
          ) : (
            <div className="empty-frame" aria-label="Prototype photograph pending">
              <span>Prototype photograph pending</span>
            </div>
          )}
        </div>
      </div>
      <div className="hero-horizon" aria-hidden="true">
        <img src="/media/earth/earth-horizon.webp" alt="" />
      </div>
    </section>
  )
}
