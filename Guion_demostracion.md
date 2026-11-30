# Sustentación individual de GARMR

1. Abre el listado. Explica que el flujo consulta análisis ficticios por HTTP y que el filtro usa el estado de cada registro.
2. Abre Portal de práctica. Señala dónde se leen severidad y recomendación. Abre Catálogo de práctica para observar el estado sin hallazgos.
3. Regresa al portal y prepara el informe. Intenta enviarlo vacío, comprueba el mensaje y el foco, luego escribe «Informe del portal de práctica». Genera e imprime el informe.
4. Cambio pequeño para sustentar: en `src/pages/Analisis.tsx` agrega un texto accesible que explique el filtro. Ejecuta `npm run format:write` y `npm run check`. Muestra el cambio en el navegador y explica por qué el servicio permanece separado.
5. Consulta de ejemplo con error: abre `/?escenario=error#/analisis`. Con `?escenario=vacio` observa la lista vacía. Quita el parámetro para volver al escenario normal.

El MP4 presenta capturas de la ejecución. Las altas residen en la memoria del simulador hasta reiniciar Vite.
