import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import type { Analisis, Informe } from "./src/types";

function json(response: ServerResponse, status: number, data: unknown) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(data));
}

async function body(
  request: IncomingMessage,
): Promise<Record<string, unknown>> {
  let content = "";
  for await (const chunk of request) {
    content += String(chunk);
    if (content.length > 4096) throw new Error("Cuerpo demasiado grande");
  }
  const value: unknown = JSON.parse(content);
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error("Se esperaba un objeto");
  return value as Record<string, unknown>;
}

export function mockApi(): Plugin {
  const analisis: Analisis[] = [
    {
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
          recomendacion: "Revisar las directivas con el equipo responsable.",
        },
        {
          id: 2,
          titulo: "Configuración de cookies por verificar",
          severidad: "baja",
          recomendacion:
            "Revisar los atributos definidos en el estándar interno.",
        },
      ],
    },
    {
      id: 2,
      sitio: "Catálogo de práctica",
      url: "https://catalogo.garmr.test",
      fecha: "2026-11-26",
      estado: "en_revision",
      hallazgos: [],
    },
  ];
  const informes: Informe[] = [];
  const middleware = (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (!url.pathname.startsWith("/api/")) {
      next();
      return;
    }
    void (async () => {
      await new Promise((resolve) => setTimeout(resolve, 160));
      const { pathname } = url;
      const scenario = url.searchParams.get("escenario");
      if (pathname === "/api/analisis" && req.method === "GET") {
        if (scenario === "error")
          return json(res, 500, { error: "Fallo simulado" });
        return json(res, 200, scenario === "vacio" ? [] : analisis);
      }
      if (pathname.startsWith("/api/analisis/") && req.method === "GET") {
        const id = pathname.split("/").at(-1);
        const item = analisis.find((a) => String(a.id) === id);
        return json(
          res,
          item ? 200 : 404,
          item ?? { error: "Análisis inexistente" },
        );
      }
      if (pathname === "/api/informes" && req.method === "POST") {
        const data = await body(req);
        const titulo =
          typeof data.titulo === "string" ? data.titulo.trim() : "";
        const id = data.analisis_id;
        if (
          typeof id !== "number" ||
          !Number.isInteger(id) ||
          titulo.length < 5 ||
          titulo.length > 80
        )
          return json(res, 400, { error: "Datos inválidos" });
        const item = analisis.find((a) => a.id === id);
        if (!item) return json(res, 404, { error: "Análisis inexistente" });
        if (
          item.estado !== "completado" ||
          informes.some((i) => i.analisis_id === id)
        )
          return json(res, 409, {
            error: "El informe ya existe o el análisis sigue en revisión",
          });
        const informe = {
          id: informes.length + 1,
          analisis_id: id,
          titulo,
          creado_en: new Date().toISOString(),
        };
        informes.push(informe);
        return json(res, 201, informe);
      }
      if (pathname.startsWith("/api/informes/") && req.method === "GET") {
        const id = pathname.split("/").at(-1);
        const item = informes.find((i) => String(i.id) === id);
        return json(
          res,
          item ? 200 : 404,
          item ?? { error: "Informe inexistente" },
        );
      }
      json(res, 404, { error: "Ruta no encontrada" });
    })().catch(() => json(res, 400, { error: "Solicitud inválida" }));
  };
  return {
    name: "api-local-demostracion",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
