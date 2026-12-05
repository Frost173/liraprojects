"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";

const testimonials = [
  {
    text: "LIRA nos ayudó a reducir el tiempo de entrega de proyectos en un 40%. La visibilidad y organización son increíbles.",
    name: "Juan Pérez",
    role: "CTO en TechCorp",
    initials: "JP",
  },
  {
    text: "Ahora todo nuestro equipo está alineado y sabemos exactamente qué hacer y cuándo hacerlo. Lo recomendamos completamente.",
    name: "María López",
    role: "Gerente de Marketing en Innova",
    initials: "ML",
  },
  {
    text: "La implementación fue súper fácil y el soporte es excelente. LIRA se adaptó rápidamente a nuestra forma de trabajar.",
    name: "Carlos Ruiz",
    role: "Gerente de Operaciones en Bright",
    initials: "CR",
  },

  {
    text: "Con LIRA logramos tener una visión clara de todos nuestros proyectos y mejorar la comunicación entre equipos.",
    name: "Andrea Torres",
    role: "Project Manager en Nexora",
    initials: "AT",
  },
  {
    text: "La gestión de tareas ahora es mucho más sencilla. Todo el equipo sabe qué debe hacer y cuándo.",
    name: "Diego Ramírez",
    role: "Director de Producto en Nova",
    initials: "DR",
  },
  {
    text: "Una plataforma intuitiva, moderna y muy fácil de implementar. Se adaptó perfectamente a nuestro equipo.",
    name: "Sofía Mendoza",
    role: "CEO en Creativa",
    initials: "SM",
  },

  {
    text: "Antes utilizábamos varias herramientas. Ahora tenemos proyectos, tareas y equipos organizados en un solo lugar.",
    name: "Luis Fernández",
    role: "Gerente de TI en Cloudify",
    initials: "LF",
  },
  {
    text: "La visibilidad que tenemos sobre los avances ha mejorado enormemente nuestra toma de decisiones.",
    name: "Valeria Castro",
    role: "COO en Impulsa",
    initials: "VC",
  },
  {
    text: "LIRA nos permitió organizar mejor nuestras prioridades y trabajar de una forma mucho más eficiente.",
    name: "Marco Silva",
    role: "Líder de Operaciones en Flow",
    initials: "MS",
  },
];

export default function Testimonials() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const testimonialsPerSlide = 3;

  const totalSlides = Math.ceil(testimonials.length / testimonialsPerSlide);

  /* CAMBIO AUTOMÁTICO */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((previousSlide) =>
        previousSlide === totalSlides - 1 ? 0 : previousSlide + 1,
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [totalSlides]);

  const startIndex = currentSlide * testimonialsPerSlide;

  const visibleTestimonials = testimonials.slice(
    startIndex,
    startIndex + testimonialsPerSlide,
  );

  return (
    <section className="testimonials">
      <div className="testimonials-container">
        <div className="testimonials-header">
          <span>LO QUE DICEN NUESTROS CLIENTES</span>

          <h2>Equipos que ya transformaron su forma de trabajar</h2>
        </div>

        <div className="testimonials-grid" key={currentSlide}>
          {visibleTestimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.name}>
              <div className="testimonial-quote">“</div>

              <p className="testimonial-text">{testimonial.text}</p>

              <div className="testimonial-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={15} fill="currentColor" />
                ))}
              </div>

              <div className="testimonial-user">
                <div className="testimonial-avatar">{testimonial.initials}</div>

                <div>
                  <h3>{testimonial.name}</h3>

                  <span>{testimonial.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="testimonial-dots">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              className={currentSlide === index ? "active" : ""}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Ir al grupo ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
