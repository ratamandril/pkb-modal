# Obsidian React Modals

Laboratorio para construir, previsualizar y probar modales reutilizables para Obsidian con React, TypeScript, Radix UI, Tailwind CSS y Lucide React.

## Requisitos

- Node.js `^22.13.0 || ^24.0.0 || >=26.0.0` (el archivo `.nvmrc` fija `22.16.0`).
- npm `>=10`

## Instalar dependencias

```bash
npm install
```

## Comandos

```bash
npm run dev                 # Laboratorio en http://localhost:5173
npm run typecheck           # Comprobación de TypeScript
npm run build:preview       # Build del laboratorio web
npm run build:templater     # Build CommonJS para Templater
npm run verify:templater    # Verifica el bundle CommonJS generado
npm run test:unit           # Pruebas del ciclo de vida del host
npm run test:coverage       # Cobertura de las pruebas unitarias
npm run test:e2e:install    # Instala Chromium para Playwright
npm run test:e2e:update     # Genera/actualiza capturas de referencia
npm run test:e2e            # Interacciones y regresión visual
npm run test:all            # Build + typechecks + unitarias + E2E
npm run build               # Ejecuta typecheck + ambos builds + verificación
npm run preview             # Previsualizar build de producción
```

## Integración con Templater

La Etapa 4 genera:

```text
dist/templater/activity.js
```

Copia ese archivo a la carpeta **User scripts folder** configurada en los ajustes de Templater. El nombre del archivo determina el nombre de la función. Ejemplo de invocación:

```javascript
<%*
const result = await tp.user.activity(tp, { size: 'medium' });

if (result === null) {
  tR += 'Modal canceled.';
} else {
  tR += `Activity: ${result.name}`;
}
%>
```

El primer argumento debe ser `tp`, porque Templater no inyecta el contexto de plantilla dentro de los scripts de usuario. El archivo generado es CommonJS autocontenido: React, React DOM, Radix, Lucide y los estilos compilados se incorporan al bundle. No necesita copiar paquetes adicionales al Vault.

La prueba guiada está en [`tests/templater/activity-template.md`](tests/templater/activity-template.md).

## Estado actual

- **Etapa 1:** verificada localmente por el usuario.
- **Etapa 2:** biblioteca inicial de componentes implementada y validada localmente por el usuario.
- **Etapa 3:** adaptador probado mediante el flujo real de Templater en Obsidian.
- **Etapa 4:** confirmación, devolución del resultado y cancelación comprobadas por el usuario dentro de Obsidian.
- **Etapa 5:** pruebas unitarias con Vitest, pruebas E2E y capturas de referencia con Playwright preparadas; requieren instalación local y primera ejecución.

## Decisiones de estilos

- Tailwind usa el prefijo `om:`.
- No se importa Preflight para evitar resets globales.
- El laboratorio simula un subconjunto de variables CSS de Obsidian.
- Los estilos propios están bajo `.orm-app`.
- Los portales Radix reciben un contenedor explícito cuando se necesita heredar el contexto visual del modal.
- Todos los iconos de interfaz se importan desde `lucide-react`; no se dibujan SVG manuales.

## Pruebas automatizadas

Las pruebas unitarias validan el ciclo de vida del adaptador en jsdom. Las pruebas E2E abren el laboratorio real en Chromium, ejercitan el formulario y los portales de Radix y comparan capturas del modal en tema claro y oscuro.

Primera ejecución en un equipo:

```bash
npm install
npm run test:e2e:install
npm run test:unit
npm run typecheck:tests
npm run test:e2e:update
npm run test:e2e
```

`test:e2e:update` genera las imágenes de referencia iniciales. Deben revisarse visualmente y guardarse en el repositorio. Las siguientes ejecuciones comparan la interfaz contra esas referencias. Ejecuta la actualización en el mismo sistema operativo/navegador usado para las comparaciones.

## Documentación

- [`docs/project-definition.md`](docs/project-definition.md): especificación del proyecto y plan de etapas.
- [`docs/progress.md`](docs/progress.md): estado por etapas, verificaciones y limitaciones.
- [`docs/testing.md`](docs/testing.md): instalación y ejecución de pruebas, capturas y regresión visual.
