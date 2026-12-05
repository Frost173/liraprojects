import { ArrowRight, Play, Check } from "lucide-react";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero-gradient"></div>

      <div className="hero-container">
        {/* CONTENIDO IZQUIERDO */}
        <div className="hero-content">
          <h1>
            Organiza. Colabora.
            <br />
            Impulsa <span>resultados.</span>
          </h1>

          <p>
            La mejor plataforma de gestión en proyectos diseñada para equipos
            que quieren trabajar con mejor eficiencia.
          </p>

          <div className="hero-buttons">
            <button className="primary-button">
              Comienza Gratis
              <ArrowRight size={19} />
            </button>

            <button className="secondary-button">
              Ver cómo funciona
              <Play size={18} />
            </button>
          </div>

          <div className="hero-benefits">
            <div>
              <Check size={15} />
              <span>14 días gratis</span>
            </div>

            <div>
              <Check size={15} />
              <span>Sin tarjeta de crédito</span>
            </div>

            <div>
              <Check size={15} />
              <span>Cancelación en cualquier momento</span>
            </div>
          </div>
        </div>

        {/* DASHBOARD */}
        <div className="hero-dashboard">
          <Image
            src="/dashboard-lira.png"
            alt="Dashboard de LIRA"
            width={900}
            height={600}
            priority
          />
        </div>
      </div>

      {/* EMPRESAS QUE CONFÍAN EN LIRA */}
      <div className="trusted-companies">
        <p>EMPRESAS QUE CONFÍAN EN LIRA</p>

        <div className="companies-list">
          <div className="company">
            <span className="company-icon">◈</span>
            <span>edtech</span>
          </div>

          <div className="company">
            <span className="company-icon">(◉)</span>
            <span>TECHO</span>
          </div>

          <div className="company">
            <span className="company-icon">✦</span>
            <span>XPRESS</span>
          </div>

          <div className="company">
            <span className="company-icon">◈</span>
            <span>edtech</span>
          </div>

          <div className="company">
            <span className="company-icon">(◉)</span>
            <span>TECHO</span>
          </div>

          <div className="company">
            <span className="company-icon">✦</span>
            <span>XPRESS</span>
          </div>
        </div>
      </div>
    </section>
  );
}
