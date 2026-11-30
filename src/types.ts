export type Severidad = "alta" | "media" | "baja";
export type Hallazgo = {
  id: number;
  titulo: string;
  severidad: Severidad;
  recomendacion: string;
};
export type Analisis = {
  id: number;
  sitio: string;
  url: string;
  fecha: string;
  estado: "completado" | "en_revision";
  hallazgos: Hallazgo[];
};
export type Informe = {
  id: number;
  analisis_id: number;
  titulo: string;
  creado_en: string;
};
export type NuevoInforme = Pick<Informe, "analisis_id" | "titulo">;
