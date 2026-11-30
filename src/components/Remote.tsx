import { useEffect, useState, type ReactNode } from "react";

type LoadState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

export function Remote<T>({
  load,
  children,
}: {
  load: (signal: AbortSignal) => Promise<T>;
  children: (data: T) => ReactNode;
}) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: "ready", data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error
            ? error.message
            : "Ocurrió un error al cargar.";
        setState({ status: "error", message });
      },
    );
    return () => controller.abort();
  }, [load, attempt]);

  if (state.status === "loading") return <p role="status">Cargando…</p>;
  if (state.status === "error")
    return (
      <section className="aviso" aria-label="Error de carga">
        <p role="alert">{state.message}</p>
        <button
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((previous) => previous + 1);
          }}
        >
          Reintentar
        </button>
      </section>
    );
  return children(state.data);
}
