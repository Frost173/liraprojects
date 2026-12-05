import { UserPlus, Users, Rocket, ArrowRight } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Crea tu cuenta",
      description:
        "Regístrate gratis y crea tu espacio de trabajo en solo unos segundos.",
      icon: <UserPlus size={50} />,
      color: "red",
    },
    {
      number: "02",
      title: "Invita a tu equipo",
      description:
        "Agrega a los integrantes de tu equipo y define roles con permisos.",
      icon: <Users size={50} />,
      color: "blue",
    },
    {
      number: "03",
      title: "Comienza a gestionar",
      description:
        "Crea proyectos, asigna tareas y empieza a lograr grandes resultados.",
      icon: <Rocket size={50} />,
      color: "dark",
    },
  ];

  return (
    <section className="how-it-works">
      <div className="container">
        <span className="subtitle">CÓMO FUNCIONA</span>

        <h2 className="title">Empieza en 3 simples pasos</h2>

        <div className="timeline">
          <div className="timeline-line">
            <span className="dots-left"></span>
            <span className="segment-gradient-1"></span>
            <span className="segment-gradient-2"></span>
            <span className="dots-right"></span>
          </div>

          {steps.map((step, index) => (
            <div className="step-wrapper" key={index}>
              <div className={`step-number ${step.color}`}>{step.number}</div>

              <div className={`card ${step.color}`}>
                <div className="icon-area">
                  <div className="icon-box">{step.icon}</div>

                  <div className={`icon-pedestal ${step.color}`}></div>
                </div>

                <h3>{step.title}</h3>

                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
