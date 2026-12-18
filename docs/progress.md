# Registro de implementación

## 2026-12-18 — Etapa 1: fundamentos del proyecto

**Estado: COMPLETADA — verificada localmente por el usuario**

### Entregado

- [x] Repositorio local `obsidian-react-modals` y estructura inicial.
- [x] Carpeta `docs/` con la especificación del proyecto.
- [x] React + TypeScript + Vite.
- [x] Tailwind CSS 4 sin Preflight y con prefijo `om:`.
- [x] Laboratorio de previsualización con tema claro y oscuro.
- [x] Modal de demostración con formulario y controles Radix.
- [x] Configuración y scripts de desarrollo/build.

### Verificación

El usuario confirmó que la Etapa 1 ya fue verificada en su entorno local. Se cierra esta etapa tomando esa comprobación como validación de ejecución local.

Nota de trazabilidad: el entorno de esta sesión no tiene acceso al registro npm (`EAI_AGAIN registry.npmjs.org`), por lo que no se repitieron aquí `npm install`, `npm run typecheck` ni `npm run build`. Esta limitación pertenece al entorno de trabajo de esta sesión y no invalida la verificación local reportada por el usuario.

---

## 2026-12-18 — Etapa 2: sistema de componentes

**Estado: COMPLETADA — validación local general confirmada por el usuario**

### Implementado

- [x] Añadida la dependencia `lucide-react` para todos los iconos de interfaz.
- [x] Añadida la dependencia `@radix-ui/react-switch`.
- [x] Creada la base reutilizable `Button` con variantes y tamaños.
- [x] Creados `Input` y `Textarea` con estado de validación.
- [x] Creado `FormField` para etiquetas, obligatoriedad, descripción y errores.
- [x] Creado `Select` basado en Radix, con soporte para contenedor de portal explícito.
- [x] Creado `Checkbox` basado en Radix.
- [x] Creado `Switch` basado en Radix.
- [x] Creado `Popover` reutilizable con contenedor de portal configurable.
- [x] Creado `Separator`.
- [x] Creados `ModalHeader` y `ModalFooter`.
- [x] Refactorizado `ActivityModal` para consumir los componentes compartidos.
- [x] Creada una galería de componentes dentro del laboratorio para probar variantes y estados.
- [x] Sustituidos los SVG escritos manualmente por componentes de icono de `lucide-react`.
- [x] Todos los selectores del sistema de estilos quedaron limitados a `.orm-app`.
- [x] Separado el reset de `html/body/#root` en `preview-host.css`, que solo importa el laboratorio de Vite y no el CSS preparado para Obsidian.

### Decisiones de implementación

- Los componentes visuales permanecen independientes de la API de Obsidian.
- Los portales reciben un contenedor explícito cuando la interfaz lo necesita.
- Se desactiva Preflight; las utilidades Tailwind conservan el prefijo `om:`.
- `lucide-react` se usa mediante importaciones nominales para permitir tree-shaking.
- Los componentes encapsulan la API Radix y exponen props orientadas al dominio de la interfaz.

### Cierre de etapa

El usuario indicó que la etapa funcionó correctamente en su entorno local y autorizó continuar. Se cierra la etapa para avanzar al adaptador. No se adjuntaron salidas detalladas de `typecheck`, build ni pruebas de accesibilidad; por trazabilidad, esos resultados individuales no se declaran aquí como auditados.

### Verificaciones realizadas en esta sesión

- [x] `package.json` parsea como JSON válido.
- [x] 19 archivos TypeScript/TSX pasan transpilación sintáctica con cero diagnósticos de sintaxis.
- [x] `src/styles/index.css` pasa el parser PostCSS.
- [x] Ningún selector de `src/styles/index.css` queda fuera del ámbito `.orm-app`.
- [x] No quedan elementos `<svg>` ni trazados SVG escritos manualmente dentro de `src/`.
- [x] Los iconos de aplicación y controles se importan desde `lucide-react`.
- [x] El modal de actividad utiliza los componentes compartidos.
- [ ] Typecheck completo: el comando se intentó, pero TypeScript global no encuentra `vite/client` porque no hay `node_modules`; no equivale a un diagnóstico de tipos del código.
- [ ] Build y verificación visual: pendientes de ejecutar.

---

## Registro de limitaciones del entorno

El entorno de esta sesión no puede resolver `registry.npmjs.org` (`EAI_AGAIN`). Esto impide instalar dependencias y ejecutar Vite o Playwright aquí. El intento de `npm run typecheck` termina en `TS2688` porque falta `vite/client` al no existir `node_modules`. La transpilación sintáctica aislada sí pasó, pero no sustituye el typecheck. No se declarará una compilación como correcta hasta que se ejecute realmente.


---

## 2026-12-18 — Etapa 3: adaptador de Obsidian

**Estado: COMPLETADA — integración principal comprobada por el usuario en Obsidian**

### Implementado

- [x] Añadido `ObsidianHost` con una API estructural para no importar `obsidian` como dependencia de runtime.
- [x] El adaptador recibe `app` y el módulo `tp.obsidian` que Templater expone.
- [x] Crea una clase dinámica que extiende la clase `Modal` recibida desde Obsidian.
- [x] Monta la vista compartida con `createRoot`.
- [x] Crea un contenedor de portal dentro del contenido del modal y lo pasa a Radix.
- [x] Devuelve el valor confirmado o `null` al cerrar/cancelar, incluyendo cierre con Escape o botón nativo.
- [x] Desmonta React y limpia el contenido en `onClose`.
- [x] Añadidos estilos específicos para la ventana nativa, usando variables CSS de Obsidian y selectores acotados.
- [x] Añadido un ejemplo tipado para abrir `ActivityModal` desde el contexto `tp`.
- [x] Implementado `BrowserHost` como `Modal` simulado para el laboratorio.
- [x] Refactorizado el laboratorio para abrir `ActivityModal` a través del mismo `openObsidianModal`; ya no monta el formulario directamente en JSX.
- [x] Añadida documentación del contrato y ciclo de vida del adaptador.

### Decisiones

- Se utiliza `tp.obsidian.Modal` en lugar de importar la API `obsidian` desde el bundle. La documentación de Templater confirma que `tp.obsidian` expone las clases de la API de Obsidian.
- `Modal` de Obsidian es el único propietario del ciclo de vida de la ventana exterior. Radix solo controla componentes internos.
- Los portales de Select y Popover se insertan en `.radix-portal-container`, dentro de la ventana nativa; no se usa `document.body`.
- Los estilos fuente se importan como texto y se inyectan una sola vez por documento. Así el bundle de Templater podrá incorporar el CSS sin depender de un archivo externo, siempre que el empaquetador de la Etapa 4 resuelva los imports `?inline`.

### Verificación del usuario

El usuario confirmó que el modal se muestra dentro de Obsidian y que el flujo principal de confirmación, devolución de datos y cancelación funciona desde Templater. Esta comprobación permite cerrar la integración principal de la Etapa 3.

Quedan como comprobaciones complementarias para regresión: revisar explícitamente Select y Popover dentro del Vault, el cierre con Escape y la apariencia con los temas reales que utilice el usuario. Las pruebas automatizadas de esta etapa cubren una parte de esos contratos en BrowserHost/jsdom, pero no sustituyen la validación del tema y las ventanas reales de Obsidian.

### Verificaciones realizadas en esta sesión

- [x] Estructura e imports locales revisados.
- [x] Transpilación sintáctica de los archivos TypeScript/TSX sin diagnósticos de sintaxis.
- [x] Typecheck aislado del adaptador con declaraciones mínimas de React/React DOM.
- [x] Pruebas simuladas del contrato del host: confirmación, cancelación, cierre nativo, portal, `aria-labelledby`, inyección única de estilos y desmontaje.
- [x] El laboratorio ejercita el mismo adaptador a través de `BrowserHost`.
- [x] El usuario comprobó la apertura del modal dentro de Obsidian y el flujo principal de confirmación, devolución y cancelación.
- [ ] Revisión específica en Obsidian de Select, Popover, Escape, tema, foco y reapertura; no fue reportada por separado y se mantiene como regresión complementaria.

### Limitación del entorno

El entorno de esta sesión no tiene `node_modules` ni conexión funcional al registro npm, por lo que los typechecks y builds completos no se repitieron aquí. La integración principal sí fue validada por el usuario dentro de Obsidian. Las pruebas automatizadas posteriores separan explícitamente las comprobaciones del navegador de las comprobaciones del host real.

---

## 2026-12-18 — Etapa 4: integración con Templater y compilación CommonJS

**Estado: COMPLETADA — bundle e integración básica validados por el usuario en Obsidian**

### Implementado

- [x] Añadida una entrada de usuario `src/templater/entries/activity.ts` para el modal de actividad.
- [x] La entrada exporta una función por defecto y valida en runtime que se haya recibido `tp.app` y `tp.obsidian.Modal`.
- [x] Se conserva el contrato de resultado: objeto de actividad al confirmar y `null` al cancelar o cerrar.
- [x] Se permiten opciones controladas para tamaño (`small`, `medium`, `large`) y clase CSS adicional.
- [x] Añadidas entradas de estilos separadas para compilar el CSS base y el CSS del host mediante Vite/Tailwind.
- [x] Añadido `scripts/build-templater.mjs`: primero compila ambos estilos con Vite y después los incorpora como texto al bundle de esbuild.
- [x] Añadido esbuild como dependencia directa de desarrollo (`^0.28.2`).
- [x] El bundle apunta a `platform: browser`, `format: cjs`, `target: chrome120`, incluye React/Radix/Lucide y define `process.env.NODE_ENV` como producción.
- [x] El proceso de compilación rechaza imports externos para que el script no dependa de `require()` de otros paquetes dentro del Vault.
- [x] El build termina con `module.exports` apuntando directamente a la función, que es el contrato esperado por Templater.
- [x] El adaptador actualiza el elemento `<style>` compartido si cambió el CSS compilado, para que una recarga de scripts no mantenga estilos antiguos mientras Obsidian sigue abierto.
- [x] Añadido `scripts/verify-templater-bundle.mjs` para verificar el export CommonJS, rechazar dependencias externas y probar la validación de `tp` antes de acceder al DOM.
- [x] Añadido `tests/templater/activity-template.md` con instrucciones de instalación y una plantilla de prueba real.
- [x] Añadidos los comandos `build:preview`, `build:templater` y `verify:templater`; `npm run build` ahora ejecuta typecheck, preview build, bundle de Templater y verificación del bundle.
- [x] Añadido `.temp/` a `.gitignore`.

### Contrato previsto para Templater

Después de compilar y copiar `dist/templater/activity.js` al User scripts folder configurado en Templater:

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

Templater documenta que los scripts de usuario son archivos `.js` CommonJS, que el nombre del archivo define el nombre de `tp.user` y que `tp` debe pasarse como argumento si el script necesita el contexto de plantilla. También documenta que `tp.obsidian` expone la API de Obsidian. Referencias: https://silentvoid13.github.io/Templater/user-functions/script-user-functions.html y https://silentvoid13.github.io/Templater/internal-functions/internal-modules/obsidian-module.html.

### Decisiones

- Se compila un archivo independiente `activity.js` para mantener simple la primera integración. La estrategia de paquete compartido se reevaluará cuando existan varios modales reales y se pueda medir la duplicación de runtime.
- Los estilos se procesan con Vite/Tailwind antes de esbuild. No se entrega el CSS fuente con `@import` sin procesar, porque el bundle de Templater no ejecuta Vite ni Tailwind en runtime.
- El bundle es autocontenido: no debe exigir React, Radix, Lucide, CSS ni imports adicionales en la carpeta del Vault.
- El artefacto está pensado para copiarse a una carpeta de scripts de usuario de Templater dentro del Vault. No se debe copiar dentro de un ámbito Node que fuerce `type: module`; Templater espera CommonJS.

### Verificación del usuario

El usuario confirmó que logró mostrar el modal en Obsidian y probó correctamente la confirmación, la devolución del resultado y la cancelación desde Templater. Esto implica que el bundle CommonJS se generó, se instaló en la carpeta de scripts de usuario y fue invocado desde una plantilla en su entorno local.

No se reportó por separado la comprobación de Escape, cierre nativo, Select, Popover ni reapertura; se mantienen como pruebas complementarias, no como resultados ya observados.

### Verificaciones realizadas en esta sesión

- [x] Revisión de la documentación de Templater sobre CommonJS, convención del nombre de archivo, paso explícito de `tp` y exposición de `tp.obsidian`.
- [x] `node --check` de los scripts de build y verificación.
- [x] Transpilación sintáctica de 27 archivos TypeScript/TSX sin diagnósticos de sintaxis.
- [x] Implementación de Vite/Tailwind + esbuild para producir el bundle CommonJS autocontenido.
- [x] El usuario confirmó la ejecución real desde Templater y el ciclo principal de confirmación, devolución de datos y cancelación.
- [ ] El build no se repitió desde este entorno porque no se dispone de `node_modules` y el acceso anterior al registro npm falló.

### Nota de trazabilidad

La compilación y la integración funcional básica se consideran verificadas por el usuario en su equipo. Las comprobaciones detalladas de Escape, Select, Popover, reapertura y limpieza siguen como objetivos de regresión de la Etapa 5.


---

## 2026-12-18 — Etapa 5: pruebas y automatización

**Estado: COMPLETADA — ejecución local y revisión visual confirmadas por el usuario**

### Implementado

- [x] Añadido Vitest con entorno `jsdom` para pruebas unitarias del adaptador.
- [x] Añadido React Testing Library y `jest-dom` para consultas semánticas y aserciones del DOM.
- [x] Añadida una suite unitaria para `openObsidianModal`: montaje, nombre accesible del diálogo, clase CSS, portal dentro del modal, confirmación, cancelación, cierre nativo, desmontaje y estilo compartido sin duplicación.
- [x] Añadido Playwright Test con Chromium para pruebas de navegador sobre el laboratorio Vite.
- [x] Añadidas pruebas E2E para validación del formulario, normalización de datos devueltos, Select, Popover, checkbox, cancelación, Escape y reapertura sin estado residual.
- [x] Añadidas capturas de referencia para modal oscuro, modal claro, Popover abierto y Select abierto, mediante `toHaveScreenshot`.
- [x] Configurados trace, vídeo y screenshot en fallos E2E.
- [x] Añadidos comandos para instalación del navegador, generación de snapshots, ejecución de pruebas, cobertura y typecheck de configuración/tests.
- [x] Actualizado README con el orden de primera ejecución y el procedimiento de actualización de snapshots.
- [x] Actualizada la especificación en `docs/project-definition.md`.

### Dependencias incorporadas

- `vitest` y `@vitest/coverage-v8` para pruebas y cobertura.
- `jsdom` para el DOM simulado de la suite unitaria.
- `@testing-library/react` y `@testing-library/jest-dom` para pruebas de componentes y adaptador.
- `@playwright/test` para pruebas E2E y regresión visual.

No se incorporó `@testing-library/user-event`: las interacciones de usuario reales se ejercitan con Playwright en Chromium; en la suite jsdom se usa `fireEvent` solo para probar el contrato interno del host.

### Comandos ejecutados por el usuario

```bash
npm install
npm run test:e2e:install
npm run typecheck:tests
npm run test:unit
npm run test:coverage
npm run test:e2e:update
npm run test:e2e
npm run test:all
```

### Resultados verificados localmente

**`npm run test:all`: COMPLETADO CORRECTAMENTE**

El comando ejecutó la secuencia completa: `build`, `typecheck:tests`, `test:unit` y `test:e2e`.

- [x] Typecheck de la aplicación (`tsc --noEmit`): correcto.
- [x] Build de previsualización con Vite: correcto; 2.323 módulos transformados.
- [x] Build del bundle de Templater: correcto; generado `dist/templater/activity.js` con tamaño de 361.2 KB.
- [x] Verificación del bundle: correcta; export CommonJS invocable, sin `require` externo y con validación de `tp`.
- [x] Typecheck de tests y configuración: correcto.
- [x] Vitest: 4/4 pruebas unitarias aprobadas.
- [x] Cobertura de `ObsidianHost.tsx`: 90.76% de statements, 70% de branches, 100% de functions y 93.65% de lines. Líneas no cubiertas: 32 y 133–135.
- [x] Playwright: 5/5 pruebas E2E aprobadas.
- [x] Las cuatro capturas de referencia fueron generadas y el usuario confirmó que se visualizaron correctamente: modal oscuro, modal claro, Popover abierto y Select abierto.
- [x] El usuario confirmó que no considera necesario realizar más pruebas para cerrar esta etapa.

### Incidencia transitoria durante la generación inicial de snapshots

En la primera ejecución de `npm run test:e2e:update`, dos pruebas excedieron el timeout de 30 segundos mientras Playwright intentaba hacer clic en la opción de Radix Select. Las otras tres pruebas pasaron y se generaron las cuatro imágenes de referencia. En la ejecución posterior de `npm run test:e2e`, las cinco pruebas pasaron; posteriormente, `npm run test:all` volvió a ejecutar la suite E2E completa con resultado 5/5.

La evidencia disponible indica un timeout transitorio de interacción durante la primera generación, no un fallo reproducible: la suite pasó en las dos ejecuciones posteriores. Se conserva esta nota por trazabilidad.

### Observación no bloqueante

Durante Vitest se mostró una advertencia de Vite sobre `configLoader: 'native'` y la importación `./vite.config` sin extensión en `vitest.config.ts`. No impidió typecheck, build ni pruebas. Puede corregirse en una tarea de mantenimiento, pero no bloquea esta entrega.

### Cierre de etapa

La Etapa 5 queda cerrada. El usuario ejecutó localmente el flujo completo, confirmó todos los resultados y revisó las cuatro capturas. No se requieren más pruebas para este cierre.

---
