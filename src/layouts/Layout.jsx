import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido
      </a>
      <main id="contenido-principal" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
