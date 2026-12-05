"use client";

import { useState } from "react";
import { ChevronDown, MessageCircle } from "lucide-react";

const faqs = [
  {
    question: "¿Qué es LIRA?",
    answer:
      "LIRA es una plataforma diseñada para ayudarte a gestionar proyectos, organizar tareas y mejorar la colaboración entre los integrantes de tu equipo.",
  },
  {
    question: "¿Puedo usar LIRA para diferentes tipos de equipos?",
    answer:
      "Sí. LIRA puede utilizarse en equipos de desarrollo de software, soporte TI, diseño, marketing, recursos humanos, operaciones, ventas, finanzas y proyectos personales.",
  },
  {
    question: "¿Necesito ingresar una tarjeta para comenzar?",
    answer:
      "No. Puedes comenzar a utilizar LIRA sin necesidad de ingresar los datos de una tarjeta de crédito.",
  },
  {
    question: "¿Puedo invitar a otros integrantes?",
    answer:
      "Sí. Puedes crear tu espacio de trabajo e invitar a los integrantes de tu equipo para colaborar en proyectos y tareas.",
  },
  {
    question: "¿Puedo cancelar mi suscripción?",
    answer:
      "Sí. Puedes cancelar o modificar tu plan según las condiciones del servicio y las necesidades de tu equipo.",
  },
];

export default function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);

  const toggleQuestion = (index: number) => {
    setActiveQuestion(activeQuestion === index ? null : index);
  };

  return (
    <section className="faq" id="faq">
      <div className="faq-container">
        {/* ENCABEZADO */}
        <div className="faq-header">
          <span>PREGUNTAS FRECUENTES</span>
          <h2>Resolvemos tus dudas</h2>
        </div>

        <div className="faq-content">
          {/* ACORDEÓN */}
          <div className="faq-list">
            {faqs.map((faq, index) => {
              const isActive = activeQuestion === index;

              return (
                <div
                  className={`faq-item ${isActive ? "active" : ""}`}
                  key={faq.question}
                >
                  <button
                    className="faq-question"
                    onClick={() => toggleQuestion(index)}
                  >
                    <span>{faq.question}</span>

                    <ChevronDown size={20} />
                  </button>

                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TARJETA DE CONTACTO */}
          <aside className="faq-contact">
            <div className="faq-contact-icon">
              <MessageCircle size={28} />
            </div>

            <h3>¿Aún tienes preguntas?</h3>

            <p>
              Nuestro equipo está listo para ayudarte y resolver cualquier duda.
            </p>

            <button>Contactar soporte</button>
          </aside>
        </div>
      </div>
    </section>
  );
}
