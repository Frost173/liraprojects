import Link from "next/link";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* PARTE SUPERIOR */}
        <div className="footer-main">
          {/* MARCA */}
          <div className="footer-brand">
            <Link href="/" className="footer-logo">
              LIRA<span>.</span>
            </Link>

            <p>
              Organiza proyectos, conecta equipos y transforma la manera de
              trabajar.
            </p>

            <div className="footer-social">
              <a href="#" aria-label="Instagram">
                <FaInstagram size={18} />
              </a>

              <a href="#" aria-label="LinkedIn">
                <FaLinkedin size={18} />
              </a>

              <a href="#" aria-label="GitHub">
                <FaGithub size={18} />
              </a>
            </div>
          </div>

          {/* NAVEGACIÓN */}

          <div className="footer-links">
            <div className="footer-column">
              <h3>Producto</h3>

              <Link href="#como-funciona">Cómo funciona</Link>

              <Link href="#soluciones">Soluciones</Link>

              <Link href="#precios">Planes</Link>
            </div>

            <div className="footer-column">
              <h3>Empresa</h3>

              <Link href="#inicio">Sobre LIRA</Link>

              <Link href="#faq">Contacto</Link>

              <Link href="#faq">Preguntas frecuentes</Link>
            </div>

            <div className="footer-column">
              <h3>Legal</h3>

              <Link href="#">Privacidad</Link>

              <Link href="#">Términos de uso</Link>

              <Link href="#">Cookies</Link>
            </div>
          </div>
        </div>

        {/* SEPARADOR */}

        <div className="footer-divider"></div>

        {/* PARTE INFERIOR */}

        <div className="footer-bottom">
          <p>© 2026 LIRA. Todos los derechos reservados.</p>

          <Link href="#inicio" className="footer-top">
            Volver arriba
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
