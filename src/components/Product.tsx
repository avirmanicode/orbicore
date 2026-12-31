import { site } from '../content/site'
import { Inspector } from './Inspector'
import { OrbitSim } from './OrbitSim'

export function Product() {
  return (
    <section className="section" id="product" aria-labelledby="product-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="product-title">The Product</h2>
        </div>
        <p className="lead">{site.productIntro}</p>
        <div className="feature-grid">
          {site.features.map((feature) => (
            <article key={feature.title} className="feature-card">
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
              {feature.status === 'planned' ? <p className="planned">Planned development. Not shown as a validated current feature.</p> : null}
            </article>
          ))}
        </div>

        <Inspector />

        <div className="explainer">
          <div>
            <p className="kicker">Educational clip</p>
            <h3>Orbital Explainer</h3>
            <p>
              A 32-second illustration of the orbital charging concept. It is not experimental data and it is not the product demonstration.
            </p>
            <p className="credit">
              The supplied clip uses an earlier working title and illustrative readouts. Those figures are not OrbiCore test results.
            </p>
          </div>
          <video
            controls
            playsInline
            preload="none"
            poster="/media/video/orbital-explainer-poster.jpg"
            aria-label="Orbital Explainer educational animation"
          >
            <source src="/media/video/orbital-explainer.mp4" type="video/mp4" />
          </video>
        </div>

        <OrbitSim />
      </div>
    </section>
  )
}
