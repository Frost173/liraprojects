import {
  Code2,
  Headphones,
  PenTool,
  Users,
  Megaphone,
  Settings,
  TrendingUp,
  Calculator,
  MoreHorizontal,
} from "lucide-react";

const solutions = [
  {
    title: "Desarrollo de Software",
    icon: Code2,
    className: "software",
  },
  {
    title: "Soporte TI",
    icon: Headphones,
    className: "support",
  },
  {
    title: "Diseño",
    icon: PenTool,
    className: "design",
  },
  {
    title: "RR.HH.",
    icon: Users,
    className: "hr",
  },
  {
    title: "Marketing",
    icon: Megaphone,
    className: "marketing",
  },
  {
    title: "Operaciones",
    icon: Settings,
    className: "operations",
  },
  {
    title: "Ventas",
    icon: TrendingUp,
    className: "sales",
  },
  {
    title: "Finanzas",
    icon: Calculator,
    className: "finance",
  },
  {
    title: "Otro o Personal",
    icon: MoreHorizontal,
    className: "other",
  },
];

export default function Solutions() {
  return (
    <section className="solutions" id="soluciones">
      <div className="solutions-container">
        {/* ENCABEZADO */}
        <div className="solutions-header">
          <span>PARA CADA EQUIPO</span>

          <h2>Una solución para cada área</h2>
        </div>

        {/* ÁREAS */}
        <div className="solutions-grid">
          {solutions.map((solution) => {
            const Icon = solution.icon;

            return (
              <article key={solution.title} className="solution-card">
                <div className={`solution-icon ${solution.className}`}>
                  <Icon size={26} />
                </div>

                <h3>{solution.title}</h3>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
