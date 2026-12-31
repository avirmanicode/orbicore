import { site } from '../content/site'
import { FeatureStage } from './FeatureStage'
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
        <FeatureStage />
        <Inspector />

        <div className="explainer">
          <h3>Explanation Video (32 secs)</h3>
          <video
            controls
            playsInline
            preload="none"
            poster="/media/video/orbital-explainer-poster.jpg"
            aria-label="Explanation Video, 32 seconds"
          >
            <source src="/media/video/orbital-explainer.mp4" type="video/mp4" />
          </video>
        </div>

        <OrbitSim />
      </div>
    </section>
  )
}
