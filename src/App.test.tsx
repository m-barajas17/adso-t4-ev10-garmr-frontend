import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import type { Analisis } from "./types";

const portal: Analisis = {
  id: 1,
  sitio: "Portal de práctica",
  url: "https://portal.garmr.test",
  fecha: "2026-11-25",
  estado: "completado",
  hallazgos: [
    {
      id: 1,
      titulo: "Política de contenido por revisar",
      severidad: "media",
      recomendacion: "Revisar las directivas.",
    },
  ],
};
const catalogo: Analisis = {
  ...portal,
  id: 2,
  sitio: "Catálogo",
  estado: "en_revision",
  hallazgos: [],
};
function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Flujos GARMR", () => {
  it("lista resultados, filtra y abre el detalle", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json([portal, catalogo]))
        .mockResolvedValueOnce(Response.json(portal)),
    );
    open("/analisis");
    expect(screen.getByText("Cargando…")).toBeTruthy();
    await screen.findByText("Catálogo");
    fireEvent.change(screen.getByLabelText("Estado"), {
      target: { value: "completado" },
    });
    expect(screen.queryByText("Catálogo")).toBeNull();
    fireEvent.click(
      screen.getByRole("link", { name: "Abrir Portal de práctica" }),
    );
    expect(
      await screen.findByText("Política de contenido por revisar"),
    ).toBeTruthy();
  });
  it("presenta la lista vacía", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json([])));
    open("/analisis");
    expect(
      await screen.findByText("No hay análisis para mostrar."),
    ).toBeTruthy();
  });
  it("reintenta después del error del servicio", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 500 }))
        .mockResolvedValueOnce(Response.json([portal])),
    );
    open("/analisis");
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Portal de práctica")).toBeTruthy();
  });
  it("indica ausencia de hallazgos para análisis en revisión", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(Response.json(catalogo)),
    );
    open("/analisis/2");
    expect(
      await screen.findByText("No hay hallazgos registrados."),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Preparar informe" })).toBeNull();
  });
  it("rechaza título corto y genera el informe con un título válido", async () => {
    const informe = {
      id: 1,
      analisis_id: 1,
      titulo: "Informe de práctica",
      creado_en: "2026-11-30T16:00:00Z",
    };
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json(portal))
      .mockResolvedValueOnce(Response.json(informe, { status: 201 }))
      .mockResolvedValueOnce(Response.json(informe))
      .mockResolvedValueOnce(Response.json(portal));
    vi.stubGlobal("fetch", fetcher);
    open("/analisis/1/informe/nuevo");
    const boton = await screen.findByRole("button", {
      name: "Generar informe",
    });
    fireEvent.click(boton);
    expect(
      screen.getByText("Escribe un título de 5 a 80 caracteres."),
    ).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(1);
    const titulo = screen.getByLabelText("Título del informe");
    expect(document.activeElement).toBe(titulo);
    fireEvent.change(titulo, { target: { value: informe.titulo } });
    fireEvent.click(boton);
    expect(
      await screen.findByRole("heading", { name: informe.titulo }),
    ).toBeTruthy();
    expect(
      await within(screen.getByRole("article")).findByText(
        "Política de contenido por revisar",
      ),
    ).toBeTruthy();
    expect(fetcher).toHaveBeenCalledWith(
      "/api/informes",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ analisis_id: 1, titulo: informe.titulo }),
      }),
    );
  });
  it("sustenta un error de guardado sin perder la entrada", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json(portal))
        .mockResolvedValueOnce(new Response(null, { status: 409 })),
    );
    open("/analisis/1/informe/nuevo");
    const campo = await screen.findByLabelText("Título del informe");
    fireEvent.change(campo, { target: { value: "Informe duplicado" } });
    fireEvent.click(screen.getByRole("button", { name: "Generar informe" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect((campo as HTMLInputElement).value).toBe("Informe duplicado");
  });
});
