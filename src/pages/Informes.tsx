import { useCallback, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heading } from "../components/Heading";
import { Remote } from "../components/Remote";
import { generarInforme, leerAnalisis, leerInforme } from "../services/garmr";
import type { Analisis } from "../types";

function InformeForm({ analisis }: { analisis: Analisis }) {
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [errorCampo, setErrorCampo] = useState("");
  const [saving, setSaving] = useState(false);

  async function generar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (saving) return;
    const titulo = input.current?.value.trim() ?? "";
    setError("");
    if (titulo.length < 5 || titulo.length > 80) {
      setErrorCampo("Escribe un título de 5 a 80 caracteres.");
      input.current?.focus();
      return;
    }
    setErrorCampo("");
    setSaving(true);
    try {
      const informe = await generarInforme({
        analisis_id: analisis.id,
        titulo,
      });
      navigate(`/informes/${informe.id}`);
    } catch (error) {
      setSaving(false);
      setError(error instanceof Error ? error.message : "No se pudo generar.");
    }
  }

  return (
    <form className="panel" onSubmit={generar} noValidate>
      <p>
        Origen: <strong>{analisis.sitio}</strong>
      </p>
      <label htmlFor="titulo">Título del informe</label>
      <input
        id="titulo"
        ref={input}
        aria-invalid={Boolean(errorCampo)}
        aria-describedby="error-titulo"
        required
      />
      <p id="error-titulo" className="error" aria-live="polite">
        {errorCampo}
      </p>
      <button type="submit" disabled={saving}>
        {saving ? "Generando…" : "Generar informe"}
      </button>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  );
}

export function InformeNuevo() {
  const { id = "" } = useParams();
  const load = useCallback(
    (signal: AbortSignal) => leerAnalisis(id, signal),
    [id],
  );
  return (
    <>
      <Link to={`/analisis/${id}`}>Volver al análisis</Link>
      <Heading>Preparar informe</Heading>
      <Remote key={id} load={load}>
        {(item) =>
          item.estado === "completado" ? (
            <InformeForm analisis={item} />
          ) : (
            <p role="status">
              El análisis debe estar completado para generar un informe.
            </p>
          )
        }
      </Remote>
    </>
  );
}

function ContenidoInforme({ analisisId }: { analisisId: number }) {
  const load = useCallback(
    (signal: AbortSignal) => leerAnalisis(String(analisisId), signal),
    [analisisId],
  );
  return (
    <Remote load={load}>
      {(item) => (
        <>
          <p>
            <strong>Sitio analizado:</strong> {item.sitio} ({item.url})
          </p>
          <h2>Resumen de hallazgos</h2>
          {item.hallazgos.length === 0 ? (
            <p>No se documentaron hallazgos.</p>
          ) : (
            <ul>
              {item.hallazgos.map((h) => (
                <li key={h.id}>
                  <strong>{h.titulo}</strong> · {h.severidad}. {h.recomendacion}
                </li>
              ))}
            </ul>
          )}
          <div className="acciones no-imprimir">
            <button onClick={() => window.print()}>
              Imprimir o guardar PDF
            </button>
            <Link to={`/analisis/${analisisId}`}>Ver análisis original</Link>
          </div>
        </>
      )}
    </Remote>
  );
}

export function InformeVista() {
  const { id = "" } = useParams();
  const load = useCallback(
    (signal: AbortSignal) => leerInforme(id, signal),
    [id],
  );
  return (
    <>
      <Heading>Informe de seguridad</Heading>
      <Remote key={id} load={load}>
        {(informe) => (
          <article className="panel">
            <h2>{informe.titulo}</h2>
            <p>
              <strong>Creación:</strong> {informe.creado_en.slice(0, 10)}
            </p>
            <ContenidoInforme analisisId={informe.analisis_id} />
          </article>
        )}
      </Remote>
    </>
  );
}
