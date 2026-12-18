# Obsidian React Modals

**Documento de definición técnica — Versión 0.2**  
**Estado:** Etapa 1 en implementación  
**Objetivo:** construir un laboratorio de desarrollo para crear, previsualizar, probar y compilar modales personalizados de Obsidian, conservando su invocación desde Templater.

---

## 1. Problema y contexto

Los modales actuales se desarrollan como scripts JavaScript independientes que manipulan el DOM. Al concentrar estructura, estilos, eventos, validaciones y ciclo de vida en esos scripts, aumentan los errores de alineación, presentación y comportamiento. Además, la interfaz solo se puede evaluar de forma fiable después de abrirla en Obsidian.

El proyecto introduce un flujo de desarrollo frontend convencional: código fuente compartido en React + TypeScript, laboratorio interactivo en navegador, pruebas y una etapa posterior de empaquetado para Templater.

La previsualización de navegador reduce las correcciones a ciegas, pero no reemplaza la validación final en Obsidian. Los componentes de interfaz serán compartidos entre ambos entornos; los contenedores y adaptadores serán diferentes.

## 2. Objetivo principal

Establecer una plataforma reutilizable para desarrollar modales de Obsidian con previsualización visual y funcional previa a su instalación, y generar artefactos JavaScript que Templater pueda invocar.

## 3. Objetivos específicos

1. Desarrollar interfaces con React y TypeScript.
2. Ejecutar el laboratorio con Vite y actualización en caliente.
3. Crear componentes visuales reutilizables.
4. Utilizar Radix UI para interacciones complejas y accesibilidad.
5. Utilizar Tailwind CSS 4 sin resets globales que interfieran con Obsidian.
6. Centralizar la iconografía en Lucide React; no crear iconos SVG manuales.
7. Simular temas y variables CSS relevantes de Obsidian en el navegador.
8. Compartir los componentes de interfaz entre BrowserHost y ObsidianHost.
9. Empaquetar más adelante los módulos necesarios para scripts CommonJS de Templater.
10. Probar estados, formularios, navegación por teclado y capturas visuales.
11. Migrar los modales existentes de forma gradual, no masiva.

## 4. Alcance

### Incluido

- Proyecto React + TypeScript.
- Vite como servidor de desarrollo.
- Radix UI como colección de primitivas interactivas.
- Tailwind CSS 4 como sistema de utilidades.
- Lucide React como fuente única de iconos de interfaz.
- Biblioteca propia de componentes.
- Laboratorio interactivo de previsualización.
- Simulación de temas claro y oscuro.
- Adaptador `ObsidianHost` para la API de Obsidian y `BrowserHost` simulado para el laboratorio.
- Empaquetado futuro para Templater.
- Pruebas unitarias, de interacción y visuales.
- Documentación técnica y de uso.

### Fuera del alcance inicial

- Reemplazar Templater.
- Crear un plugin de Obsidian completo para gestionar todos los modales.
- Migrar todos los scripts existentes desde el principio.
- Reproducir Obsidian íntegramente en el navegador.
- Permitir que los componentes visuales escriban notas directamente sin contratos de integración explícitos.

## 5. Stack tecnológico

| Tecnología | Responsabilidad |
|---|---|
| React | Composición de interfaces y estado de UI |
| TypeScript | Tipos, contratos y seguridad estática |
| Radix UI | Primitivas de interacción y accesibilidad |
| Tailwind CSS 4 | Estilos utilitarios |
| Lucide React | Iconografía de interfaz mediante componentes importados |
| Vite | Desarrollo, HMR y build del laboratorio |
| esbuild | Empaquetado futuro de entradas Templater |
| Vitest | Pruebas unitarias futuras |
| Playwright | Automatización de navegador y capturas futuras |
| Obsidian API | Ventana y contexto de ejecución real |
| Templater | Invocación desde plantillas |

Las versiones se mantienen declaradas en `package.json` y deberán quedar fijadas en `package-lock.json` cuando se instalen las dependencias en un entorno con acceso al registro npm.

## 6. Arquitectura

### 6.1. Interfaz compartida

Los componentes React contienen la estructura, el estado local, las validaciones de interfaz y la presentación. No deben conocer si se están ejecutando en un navegador o dentro de Obsidian.

El contrato del modal debe separar:

- Props de entrada.
- Resultado confirmado.
- Cancelación.
- Errores de ejecución.

Los componentes no deben tener responsabilidad directa sobre escritura de notas o archivos.

### 6.2. Adaptadores de entorno

**BrowserHost** proporciona una implementación simulada del pequeño contrato de `Modal` que utiliza el adaptador. El laboratorio abre los modales mediante `openObsidianModal` también en el navegador; solo cambia la clase `Modal` inyectada. Así se ejercita el mismo ciclo de montaje, portal, confirmación, cierre y desmontaje.

**ObsidianHost** recibe `app` y el módulo `tp.obsidian` de Templater. Crea una clase que extiende la clase `Modal` recibida, monta React en el contenido, proporciona un contenedor interno para los portales de Radix, administra confirmación/cancelación y desmonta React para liberar recursos. Los estilos se inyectan una sola vez por documento y utilizan variables CSS de Obsidian.

La documentación de Templater confirma que `tp.obsidian` expone funciones y clases de la API de Obsidian. El contrato utilizado por el adaptador está tipado de forma estructural; su disponibilidad efectiva y su comportamiento de ciclo de vida deben confirmarse con una prueba dentro de un Vault. No se importa `obsidian` desde un script CommonJS ordinario.

### 6.3. Compilación

El laboratorio Vite y los bundles de Templater son salidas distintas. El build del laboratorio no demuestra por sí solo que el bundle CommonJS funcionará en Templater.

La etapa de integración determinará si conviene un bundle único compartido o uno por modal. Se priorizará evitar duplicar React y React DOM si el mecanismo de carga final lo permite, sin introducir un runtime externo difícil de instalar.

## 7. Flujo de desarrollo

1. Modificar el componente React/TypeScript.
2. Ver la actualización en el laboratorio Vite.
3. Probar estados e interacciones.
4. Capturar los estados visuales relevantes.
5. Corregir estructura, estilos o lógica.
6. Ejecutar typecheck y build.
7. En etapas posteriores, generar el bundle Templater.
8. Instalarlo en un Vault de pruebas.
9. Validar apariencia, API de Obsidian, portales, teclado, cierre y resultado real.

## 8. Contrato previsto con Templater

La sintaxis de invocación que se busca conservar es:

```javascript
<%*
const result = await tp.user.activity(tp, { mode: "create" });
if (result) tR += `Actividad: ${result.name}`;
%>
```

Contrato conceptual inicial:

```typescript
interface ActivityResult {
  name: string;
  category: 'event' | 'food' | 'other';
  isPublic: boolean;
  notes: string;
}

type ModalResult<T> = T | null;
```

La cancelación devuelve `null`. La confirmación devuelve un objeto validado. Los errores inesperados se rechazan como errores, no se convierten silenciosamente en una cancelación.

## 9. Estructura prevista

```text
obsidian-react-modals/
├── docs/
│   └── project-definition.md
├── src/
│   ├── components/
│   ├── modals/
│   ├── hosts/
│   ├── preview/
│   ├── styles/
│   ├── templater/
│   └── types/
├── tests/
├── scripts/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

La estructura puede evolucionar según los resultados de la prueba de integración. Se evitará crear capas vacías antes de que tengan una responsabilidad real.

## 10. Sistema de componentes

### Controles iniciales

- Button.
- Input.
- Textarea.
- Label.
- Select.
- Checkbox.
- Switch.
- Radio Group.
- FormField.
- Separator.

### Componentes de estructura

- ModalHeader.
- ModalBody.
- ModalFooter.
- FormSection.
- FormActions.

### Componentes interactivos

- Popover.
- Dropdown Menu.
- Tooltip.
- Alert Dialog solo si hay una necesidad real; no se duplicará la ventana exterior de Obsidian con otro Dialog modal de Radix.

No se incorporará shadcn/ui en la etapa inicial. Se podrán adoptar patrones de implementación cuando aporten valor concreto.

## 11. Estilos y compatibilidad

### Tailwind CSS 4

- Utilizar el prefijo `om:` para las clases generadas.
- Omitir Preflight importando `theme.css` y `utilities.css` sin importar `preflight.css`.
- Evitar resets globales.
- Mantener los estilos particulares del laboratorio bajo `.orm-app`.
- Mantener nombres de clases y selectores suficientemente aislados.

### Variables de Obsidian

En la aplicación real se utilizarán, cuando existan, variables como:

- `--background-primary`
- `--background-secondary`
- `--background-modifier-border`
- `--text-normal`
- `--text-muted`
- `--text-accent`
- `--interactive-accent`

El laboratorio simulará un subconjunto de estas variables para los temas claro y oscuro. La apariencia exacta se comprobará posteriormente con los temas instalados en Obsidian.

### Portales Radix

Los componentes que utilicen portales deberán aceptar un contenedor de portal desde el host. En Obsidian se utilizará un elemento contenido en la ventana modal, no `document.body` por defecto.

No se envolverá la ventana Modal de Obsidian con otra ventana Dialog de Radix. Radix se utilizará para controles internos como Select y Popover.

### Accesibilidad

Se verificarán etiquetas, foco, navegación por teclado, mensajes de error, estados deshabilitados, contraste y limpieza al cerrar.

## 12. Laboratorio visual

El laboratorio permitirá:

1. Seleccionar un modal.
2. Abrirlo y cerrarlo.
3. Cambiar entre tema claro y oscuro.
4. Probar dimensiones de vista.
5. Interactuar con controles reales.
6. Inspeccionar resultados de prueba.
7. Mostrar estados de validación.
8. Capturar imágenes de referencia.

No pretende reproducir íntegramente Obsidian; es un entorno para validar la interfaz compartida antes de la prueba final en la aplicación real.

## 13. Pruebas

**Vitest:** validaciones, transformación de datos, funciones auxiliares y contratos independientes de Obsidian.

**Playwright:** apertura, interacción, formularios, estados, temas, dimensiones y capturas.

**Obsidian real:** invocación desde Templater, integración con `Modal`, variables CSS reales, portales, foco, cierre, limpieza y devolución de resultados.

La evidencia visual y los resultados de pruebas se guardarán cuando sea útil para comparar cambios y detectar regresiones.

## 14. Artefactos de distribución

Los archivos compilados se generarán en `dist/` y no se editarán manualmente. La salida final deberá cumplir:

- Formato CommonJS compatible con Templater.
- Dependencias de interfaz incluidas en el bundle o disponibles de forma explícita.
- API de Obsidian resuelta desde el contexto real.
- Sin imports que Templater no pueda resolver.
- CSS integrado o cargado de manera compatible.
- Contrato de exportación compatible con `tp.user`.

La ubicación final en el Vault se configurará cuando se conozca la ruta de scripts de usuario de Templater.

## 15. Etapas de implementación

### Etapa 1 — Fundamentos y laboratorio

- Crear React + TypeScript + Vite.
- Configurar Radix UI.
- Configurar Tailwind CSS 4 sin Preflight y con prefijo.
- Crear el laboratorio de previsualización.
- Crear un modal demostrativo con Select, Popover, Checkbox, validación, cancelar y confirmar.
- Comprobar typecheck y build en un entorno con dependencias instaladas.

**Resultado:** entorno base y modal interactivo en navegador.

### Etapa 2 — Biblioteca de componentes

- Construir componentes de acción, campos, selectores y controles reutilizables.
- Encapsular primitivas Radix con una API visual consistente.
- Utilizar Lucide React como fuente única de iconos; no dibujar SVG manuales.
- Añadir una galería interactiva para comprobar variantes y estados.

- Definir variantes visuales consistentes.
- Completar pruebas de teclado, foco, estados y accesibilidad.
- Verificar el aspecto de la biblioteca en los temas simulados.

**Resultado:** biblioteca inicial compartida.

### Etapa 3 — Adaptador de Obsidian

- Crear ventana con `tp.obsidian.Modal`.
- Montar React con `createRoot`.
- Configurar el portal interno de Radix.
- Gestionar confirmación, cancelación, cierre y desmontaje.
- Inyectar estilos acotados y utilizar variables de tema reales.
- Validar la ventana y los portales dentro de un Vault.

**Resultado:** adaptador compartido por BrowserHost y ObsidianHost; el usuario verificó la apertura desde Templater y el flujo principal dentro de Obsidian.

### Etapa 4 — Integración con Templater

- Crear entradas CommonJS.
- Resolver el acceso a la API de Obsidian.
- Definir argumentos, resultados, cancelación y errores.
- Generar bundle.
- Invocar desde una plantilla real.

**Resultado:** modal compilado y utilizable desde Templater.

### Etapa 5 — Pruebas y automatización

Objetivo: reducir regresiones funcionales y visuales mediante pruebas repetibles.

Herramientas:

- Vitest + jsdom + Testing Library para probar el contrato y ciclo de vida del adaptador.
- Playwright Test + Chromium para ejecutar el laboratorio real, interactuar con los controles y comparar capturas.

Actividades:

1. Probar montaje, confirmación, cancelación, cierre nativo, portales e higiene del DOM.
2. Probar validación de formularios y devolución de datos en Chromium.
3. Probar Select y Popover dentro del contenedor de portales del modal.
4. Probar cancelación, Escape y reapertura sin estado residual.
5. Generar capturas de referencia para tema oscuro, tema claro, Popover y Select desplegado.
6. Comparar capturas en ejecuciones posteriores y conservar trace, vídeo y screenshot en fallos.
7. Documentar instalación, ejecución y actualización de referencias visuales.

**Resultado:** ciclo de desarrollo reproducible con pruebas unitarias, pruebas E2E y referencias visuales revisables. Las pruebas del BrowserHost no sustituyen la validación en Obsidian real.

### Etapa 6 — Migración gradual

- Elegir un modal existente.
- Documentar su contrato actual.
- Migrarlo al nuevo sistema.
- Comparar comportamiento y resultado.
- Migrar otros modales solo después de validar el primero.

**Resultado:** primer modal real migrado y validado.

## 16. Criterios de aceptación

### Laboratorio

- [ ] El proyecto inicia con Vite.
- [ ] La previsualización es interactiva.
- [ ] Los temas claro y oscuro funcionan.
- [ ] Se puede abrir y cerrar el modal.
- [ ] Select, Popover y Checkbox funcionan.
- [ ] Se puede inspeccionar el objeto de resultado.

### Compilación

- [ ] TypeScript no reporta errores.
- [ ] Vite genera build de producción.
- [ ] Las dependencias quedan fijadas en lockfile.

### Obsidian y Templater

- [x] El usuario confirmó apertura desde una plantilla y uso de la ventana modal.
- [x] El usuario confirmó que cancelar devuelve el resultado de cancelación y confirmar devuelve datos.
- [ ] Probar explícitamente Select y Popover en Obsidian real.
- [ ] Probar Escape, cierre nativo y reapertura en Obsidian real.
- [ ] Comprobar foco, estilos y tema con la configuración real del usuario.

### Pruebas automatizadas

- [ ] Typecheck de configuración y pruebas.
- [ ] Pruebas unitarias Vitest.
- [ ] Pruebas E2E Playwright en Chromium.
- [ ] Generar y revisar capturas base para cuatro estados visuales.
- [ ] Repetir Playwright sin actualizar snapshots y verificar regresión visual.

## 17. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Diferencias navegador/Obsidian | Compartir componentes y validar en Obsidian |
| Conflictos CSS | Prefijo Tailwind, sin Preflight, estilos aislados |
| Portales fuera de la ventana | Contenedor de portal por host |
| Bundle pesado | Medir tamaño y evaluar runtime compartido |
| Acceso a API desde Templater | Prueba de integración antes de fijar arquitectura |
| Cierre incompleto | Unmount React y limpieza de listeners/recursos |
| Versiones incompatibles | Node mínimo documentado y lockfile |
| Sin acceso a Obsidian en el entorno cloud | Prueba final en Vault de usuario |

## 18. Decisiones abiertas

| Decisión | Estado |
|---|---|
| Nombre definitivo del repositorio | Provisional: `obsidian-react-modals` |
| React + TypeScript | Adoptado |
| Vite | Adoptado |
| Radix UI | Adoptado para primitivas seleccionadas |
| Tailwind CSS 4 | Adoptado, sin Preflight y prefijo `om:` |
| Lucide React | Adoptado como fuente única de iconos |
| Modal nativo de Obsidian | Propuesto para host real |
| Acceso a la API desde Templater | Verificado mediante `tp.obsidian.Modal` por el flujo real |
| Uno o varios bundles | Un bundle por modal para el primer prototipo |
| Integración de CSS en bundle final | Implementada en la Etapa 4 y validada por el usuario al mostrar el modal |
| Destino de scripts en Vault | Carpeta User scripts folder de Templater, configurada localmente |
| Playwright y Vitest | Implementación preparada en Etapa 5; pendiente ejecución local |

## 19. Principios de desarrollo

1. Una única implementación de interfaz compartida.
2. Separación entre UI, adaptación de entorno y lógica de integración.
3. Reutilización sin crear abstracciones prematuras.
4. Dependencias justificadas por necesidades reales.
5. Compatibilidad con la invocación de Templater.
6. Accesibilidad desde el diseño inicial.
7. Pruebas y validación por etapas.
8. Evidencia visual para corregir problemas.
9. Migración incremental, preservando contratos existentes.
10. No afirmar compatibilidad con Obsidian hasta probar el bundle en Obsidian.

## 20. Primer prototipo integral

El primer prototipo funcional completo deberá incluir:

- Ventana modal.
- Encabezado y pie.
- Campo de texto.
- Select de Radix.
- Popover.
- Checkbox.
- Validación.
- Cancelación.
- Confirmación.
- Temas claro y oscuro.
- Devolución de un objeto.
- Capturas automatizadas.
- Compilación CommonJS.
- Ejecución desde Templater.

**Condición para avanzar:** el mismo componente de interfaz funciona en el laboratorio y dentro de Obsidian, conservando sus interacciones, estilos fundamentales y contrato de resultados.

---

**Fin del documento de definición técnica.**


## Anexo de implementación — Etapa 4

La primera integración Templater se implementa mediante `src/templater/entries/activity.ts`. Esta entrada valida el contexto recibido y exporta una única función por defecto. El proceso `scripts/build-templater.mjs` compila los estilos con Vite/Tailwind, los inyecta como texto mediante un plugin de esbuild y convierte el módulo a CommonJS. El `footer` del empaquetado expone directamente la función en `module.exports`, requisito para que Templater la registre como `tp.user.activity`.

El artefacto inicial es `dist/templater/activity.js`. La automatización también incorpora `scripts/verify-templater-bundle.mjs`, que comprueba el contrato del módulo y que no necesite imports externos. Estas comprobaciones se ejecutarán una vez instaladas las dependencias; la prueba definitiva es copiar el artefacto al User scripts folder de Templater y ejecutarlo desde una plantilla dentro de Obsidian.
