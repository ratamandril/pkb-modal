# Pruebas y regresión visual

Esta guía corresponde a la Etapa 5 de `obsidian-react-modals`. La suite tiene dos niveles: pruebas del ciclo de vida del adaptador en un DOM simulado y pruebas E2E del laboratorio en Chromium. Ninguno de esos niveles sustituye las comprobaciones puntuales dentro de Obsidian.

## Requisitos

- Node.js `^22.13.0 || ^24.0.0 || >=26.0.0` (el `.nvmrc` fija `22.16.0`).
- npm `>=10`.
- Dependencias instaladas desde `package.json`.
- Chromium instalado mediante Playwright.

## Instalación inicial

```bash
npm install
npm run test:e2e:install
```

## Pruebas unitarias del adaptador

```bash
npm run typecheck:tests
npm run test:unit
npm run test:coverage
```

`tests/unit/hosts/ObsidianHost.test.tsx` verifica: montaje de React, nombre accesible del diálogo, contenedor de portales, clases adicionales, resultado confirmado, cancelación, cierre desde el host y limpieza del contenido. La suite usa un `Modal` falso porque estas pruebas aíslan el contrato del adaptador; no importan ni ejecutan la aplicación Obsidian.

## Pruebas E2E del laboratorio

```bash
npm run test:e2e
```

Playwright levanta Vite automáticamente en `http://127.0.0.1:5173`. Las pruebas están en `tests/e2e/preview.spec.ts` y cubren:

- Validación de campos obligatorios y borrado del mensaje de error.
- Normalización del nombre y notas, selección de categoría y valor del checkbox.
- Devolución del objeto al laboratorio.
- Select y Popover renderizados dentro de `.radix-portal-container`.
- Cancelación, cierre con Escape y reapertura sin estado residual.
- Capturas del modal en tema oscuro y claro, con Popover abierto y Select desplegado.

## Crear las referencias visuales iniciales

La primera vez no existen imágenes base. Generarlas con: 

```bash
npm run test:e2e:update
```

Playwright guarda los PNG en `tests/e2e/preview.spec.ts-snapshots/`. Abrir y revisar cada imagen antes de conservarla. No aceptar automáticamente una captura si refleja un defecto de diseño. Después ejecutar: 

```bash
npm run test:e2e
```

Este comando compara la interfaz actual con las imágenes base. Si un cambio visual es intencional, revisar las diferencias y volver a generar las referencias con `npm run test:e2e:update`.

Para reducir falsos positivos, conservar el mismo sistema operativo, versión de Chromium, tamaño de viewport y escala al crear y comparar capturas. Las diferencias de renderizado entre plataformas pueden afectar los píxeles.

## Informe y depuración

```bash
npm run test:e2e:ui
npm run test:e2e:report
```

Ante un fallo E2E, Playwright conserva trace, vídeo y screenshot. Revisar el informe HTML antes de actualizar snapshots.

## Ejecución completa

```bash
npm run test:all
```

Ejecuta el build de producción y el bundle Templater, el typecheck de las pruebas/configuración, la suite unitaria y las pruebas E2E.

## Límite de cobertura

El BrowserHost simula solo el contrato de la ventana exterior. Una prueba E2E correcta no demuestra que la API real de Obsidian, sus temas instalados, el manejo de foco de su modal ni sus reglas de z-index se comporten igual. Antes de migrar modales de producción, repetir en Obsidian: apertura desde Templater, tema claro/oscuro disponible, Select, Popover, Escape, botón de cierre nativo, confirmación, cancelación y reapertura.
