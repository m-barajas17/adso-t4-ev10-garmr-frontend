import { Link, Navigate, Route, Routes } from "react-router-dom";
import { AnalisisLista, AnalisisDetalle } from "./pages/Analisis";
import { InformeNuevo, InformeVista } from "./pages/Informes";

export function App() {
  return (
    <>
      <nav aria-label="Navegación principal">
        <div className="marco">
          <Link className="marca" to="/analisis">
            GARMR
          </Link>
          <Link to="/analisis">Análisis</Link>
        </div>
      </nav>
      <main className="marco" id="contenido">
        <Routes>
          <Route path="/" element={<Navigate to="/analisis" replace />} />
          <Route path="/analisis" element={<AnalisisLista />} />
          <Route path="/analisis/:id" element={<AnalisisDetalle />} />
          <Route
            path="/analisis/:id/informe/nuevo"
            element={<InformeNuevo />}
          />
          <Route path="/informes/:id" element={<InformeVista />} />
          <Route
            path="*"
            element={
              <p>
                Ruta no encontrada.{" "}
                <Link to="/analisis">Volver a análisis</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </>
  );
}
