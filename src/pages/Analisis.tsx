import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heading } from "../components/Heading";
import { Remote } from "../components/Remote";
import { leerAnalisis, listarAnalisis } from "../services/garmr";

const estado = { completado: "Completado", en_revision: "En revisión" };
const severidades = { alta: "Alta", media: "Media", baja: "Baja" };

export function AnalisisLista() {
  const [filtro, setFiltro] = useState("");
  return (
    <>
      <div className="encabezado">
        <div>
          <Heading>Análisis web</Heading>
          <p className="subtitulo">
            Consulta hallazgos de seguridad documentados y genera informes de
            revisión.
          </p>
        </div>
        <div>
          <label htmlFor="estado">Estado</label>
          <select
            id="estado"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="completado">Completado</option>
            <option value="en_revision">En revisión</option>
          </select>
        </div>
      </div>
      <Remote load={listarAnalisis}>
        {(data) => {
          const coincidencias = data.filter(
            (item) => !filtro || item.estado === filtro,
          );
          return coincidencias.length === 0 ? (
            <p className="aviso" role="status">
              No hay análisis para mostrar.
            </p>
          ) : (
            <ul className="cuadricula">
              {coincidencias.map((item) => (
                <li key={item.id}>
                  <article>
                    <span className="etiqueta">{estado[item.estado]}</span>
                    <h2>{item.sitio}</h2>
                    <p>
                      {item.fecha} · Hallazgos: {item.hallazgos.length}
                    </p>
                    <Link to={`/analisis/${item.id}`}>Abrir {item.sitio}</Link>
                  </article>
                </li>
              ))}
            </ul>
          );
        }}
      </Remote>
    </>
  );
}

export function AnalisisDetalle() {
  const { id = "" } = useParams();
  const load = useCallback(
    (signal: AbortSignal) => leerAnalisis(id, signal),
    [id],
  );
  return (
    <>
      <Link to="/analisis">Volver a análisis</Link>
      <Heading>Detalle del análisis</Heading>
      <Remote key={id} load={load}>
        {(item) => (
          <>
            <section className="panel" aria-labelledby="datos-analisis">
              <h2 id="datos-analisis">{item.sitio}</h2>
              <dl>
                <dt>Sitio de prueba</dt>
                <dd>{item.url}</dd>
                <dt>Fecha</dt>
                <dd>{item.fecha}</dd>
                <dt>Estado</dt>
                <dd>{estado[item.estado]}</dd>
              </dl>
              {item.estado === "completado" && (
                <Link className="boton" to={`/analisis/${id}/informe/nuevo`}>
                  Preparar informe
                </Link>
              )}
            </section>
            <section aria-labelledby="hallazgos">
              <h2 id="hallazgos">Hallazgos registrados</h2>
              {item.hallazgos.length === 0 ? (
                <p role="status">No hay hallazgos registrados.</p>
              ) : (
                <ul className="cuadricula">
                  {item.hallazgos.map((h) => (
                    <li key={h.id}>
                      <article>
                        <h3>{h.titulo}</h3>
                        <p>
                          <strong>Severidad:</strong> {severidades[h.severidad]}
                        </p>
                        <p>{h.recomendacion}</p>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </Remote>
    </>
  );
}
