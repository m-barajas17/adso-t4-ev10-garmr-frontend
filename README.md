# GARMR · Evidencia 10

Miguel Barajas · Ficha 3404915 · Instructor Mauro Tarazona · SENA ADSO

Entorno comprobado: Node.js 24.22.3 · npm 11.19.1 · react 19.3.1 · typescript 6.0.3 · vite 8.4.0 · vitest 5.1.2. Los archivos de aplicación están aquí. Las evidencias de ejecución están en la carpeta de resultados del ZIP.

```bash
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Abre la URL anunciada por Vite. Para el escenario vacío usa `/?escenario=vacio#/analisis` y para el error usa `/?escenario=error#/analisis`. Quita el parámetro para volver al estado normal. Los registros creados se conservan en la memoria del servidor y se reinician con Vite. Se incluyen 6 pruebas aprobadas, pruebas de interacción y archivos en `Pruebas_y_Resultados`.

`src/pages` contiene las rutas, `src/components` las piezas compartidas, `src/types.ts` los tipos y `src/services` el cliente HTTP. `mockApi.ts` simula las respuestas durante dev y preview. Para ejecutar una compilación en otro alojamiento se necesita un servicio que implemente el contrato local. La demostración usa datos ficticios.

El archivo .bundle conserva el repositorio Git portátil. Desde Pruebas_y_Resultados ejecuta `git clone archivo.bundle carpeta` sustituyendo archivo.bundle por el nombre del repositorio incluido. El repositorio remoto se define en el entorno institucional.
