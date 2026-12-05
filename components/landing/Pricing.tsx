import { Check } from "lucide-react";

const plans = [
  {
    name: "Básico",
    description: "Ideal para pequeñas empresas",
    popular: false,
    features: [
      "Hasta 5 usuarios",
      "Gestión básica de proyectos",
      "Gestión de tareas",
      "Sprint Backlog",
      "Soporte por correo",
    ],
  },
  {
    name: "Profesional",
    description: "Para empresas en crecimiento",
    popular: true,
    features: [
      "Usuarios ilimitados",
      "Gestión avanzada de proyectos",
      "Sprint Planning / Review / Retrospective",
      "Gestión de roles y permisos",
      "Soporte prioritario",
    ],
  },
  {
    name: "Empresarial",
    description: "Para grandes organizaciones",
    popular: false,
    features: [
      "Múltiples equipos de trabajo",
      "Auditoría e historial de cambios",
      "Integraciones empresariales",
      "Capacitación personalizada",
      "Soporte 24/7",
    ],
  },
];

export default function Pricing() {
  return (
    <section className="pricing" id="precios">
      <div className="pricing-container">
        {/* ENCABEZADO */}
        <div className="pricing-header">
          <span>PON A LIRA EN ACCIÓN</span>

          <h2>Elige el plan perfecto para tu equipo</h2>
        </div>

        {/* PLANES */}
        <div className="pricing-grid">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`pricing-card ${plan.popular ? "popular" : ""}`}
            >
              {/* ETIQUETA */}
              {plan.popular && <div className="popular-badge">MÁS POPULAR</div>}

              {/* INFORMACIÓN */}
              <div className="pricing-card-header">
                <h3>{plan.name}</h3>

                <p>{plan.description}</p>
              </div>

              {/* CARACTERÍSTICAS */}
              <ul className="pricing-features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={20} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* BOTÓN */}
              <button
                className={`pricing-button ${
                  plan.popular ? "pricing-button-primary" : ""
                }`}
              >
                Solicitar Demo
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
