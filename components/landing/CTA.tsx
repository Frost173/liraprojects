import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="cta">
      <div className="cta-container">
        <div className="cta-decoration cta-decoration-one"></div>
        <div className="cta-decoration cta-decoration-two"></div>

        <div className="cta-content">
          <span className="cta-tag">COMIENZA HOY</span>

          <h2>
            Organiza el trabajo.
            <br />
            Impulsa grandes resultados.
          </h2>

          <p>
            Centraliza tus proyectos, organiza tus tareas y mantén a todo tu
            equipo conectado en un solo lugar.
          </p>

          <Link href="/registro" className="cta-button">
            Comenzar ahora
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
