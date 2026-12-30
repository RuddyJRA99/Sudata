# Sudata Móvil

PWA con React, TypeScript y Vite, instalable en Android e iOS desde el navegador.

## Comandos

- `npm run dev`: desarrollo (sin service worker)
- `npm run build`: compila a `dist/`
- `npm run preview`: sirve `dist/` con manifest y service worker
- `npm run lint`: análisis estático
- `npm test`: pruebas de la lógica
- `npm run icons`: regenera los íconos desde `public/logo.svg`

## Instalar en el teléfono

La app debe servirse por **HTTPS** (`localhost` es la única excepción).

- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal* / *Instalar app*
- **iOS (Safari):** Compartir → *Agregar a inicio*

El nombre, los colores y los íconos del manifest están en `vite.config.ts`.

## Publicación

Cada merge a `main` que cambie `Sudata.Movil/` ejecuta `.github/workflows/deploy-pages.yml`: pasa el
lint y las pruebas, compila y publica en GitHub Pages. Si algo falla, no se publica.

La variable `BASE_PATH` indica la ruta donde se sirve la app (`/Sudata/` en GitHub Pages, `/` en local).

## Diseño

Material Design 3 sobre [Material UI](https://mui.com/material-ui/), con modo claro y oscuro según el teléfono. La pantalla de ejecución de una rutina es siempre oscura.

- `src/theme/colorRoles.ts`: genera la paleta a partir del color de marca (`SEED_COLOR`)
- `src/theme/theme.ts`: formas, tipografía y medidas de Material 3 para los componentes
- `src/components/`: componentes compartidos entre pantallas

En los estilos se usan los colores del tema (`roles.surface`, `text.secondary`…), nunca valores fijos.
Al cambiar `SEED_COLOR`, actualizar también los `theme-color` de `index.html`.

## Base de datos local

IndexedDB mediante [Dexie](https://dexie.org). Los datos viven solo en el dispositivo.

- `src/db/db.ts`: tablas y versiones del esquema
- `src/db/routines.ts`, `src/db/workouts.ts` y `src/db/settings.ts`: operaciones de cada tabla
- `src/db/migrateBlocks.ts`: convierte las rutinas guardadas con versiones anteriores
- `src/db/persistence.ts`: pide al navegador que no borre los datos

Para agregar una tabla: definir su tipo, sumar una nueva `db.version(n)` en `db.ts`
y crear un archivo con sus operaciones. Los componentes leen con `useLiveQuery`.
Nunca modificar una versión ya publicada.

## Ajustes

Se cambian en **Ajustes** (menú **⋮** de la lista de rutinas) y se guardan al momento. La tabla
`settings` tiene una fila por ajuste (`name`, `value`) y solo con lo que cambió el usuario: si falta
o su valor no es válido, se usa el valor por defecto.

- `src/settings/definitions.ts`: lista de ajustes, con sus opciones y valor por defecto
- `src/settings/settings.ts`: carga los ajustes antes de dibujar la app y los deja en memoria;
  los componentes leen con `useSettings`
- `src/settings/SettingsScreen.tsx`: pantalla de ajustes

El idioma es uno de los ajustes: sus opciones salen de los idiomas disponibles (ver **Idiomas**).

Para agregar un ajuste: sumarlo a la lista, poner sus textos en los idiomas y su control en la
pantalla. No necesita una nueva versión de la base de datos.

## Rutinas

Una rutina es un árbol de bloques: eventos (`countdown`, `rest`, `repts`) y series (`repeat`).
Se crean, editan, guardan y ejecutan. Al ejecutar hay una cuenta previa de 3 segundos y se ve un
evento a la vez. Al terminar la cuenta previa, un countdown o un descanso suena y vibra (los iPhone no
permiten vibrar a una app web y, en modo silencio, tampoco suenan). Se puede salir guardando el punto alcanzado: al pulsar Iniciar de nuevo se elige
entre reanudar o empezar de cero, y el tiempo fuera no cuenta. Si la app se cierra con la rutina en
pantalla, al abrirla continúa donde estaba.

- `src/routines/routine.ts`: tipos de la rutina y sus bloques
- `src/routines/player/engine.ts`: motor de ejecución (pasos, temporizador, pausa, salto y registro)
- `src/routines/workout.ts`: registro de un entrenamiento, con su duración y lo logrado en cada serie
- `src/routines/player/`: todo lo que se usa al iniciar una rutina: motor, pantallas, sonido y diálogo para continuar
- `src/routines/schedule.ts`: programación, guardada como texto iCalendar (`DTSTART` + `RRULE`)
- `src/routines/validateRoutine.ts`: reglas que debe cumplir una rutina para guardarse
- `src/routines/routineJson.ts`: lee y escribe el JSON de una rutina, y dice dónde están los errores
- `src/routines/blocks/`: editor visual por bloques; el JSON es la vista alternativa
- `src/routines/blockTree.ts`: agregar, mover, copiar y quitar bloques

Para agregar un tipo de bloque: definirlo en `routine.ts`, sumar sus propiedades en `routineJson.ts`,
sus reglas en `validateRoutine.ts` y su aspecto en `blocks/appearance.ts`.

### JSON de una rutina

El mismo formato sirve para importar una rutina y para editarla. En la base, `schedule` se guarda
como texto iCalendar.

```json
{
  "name": "Pierna",
  "description": "",
  "intensity": 7,
  "schedule": {
    "frequency": "weekly",
    "interval": 1,
    "weekdays": ["MO", "TH"],
    "startDate": "2026-12-24",
    "time": "07:00",
    "endDate": null
  },
  "blocks": [
    {
      "type": "repeat",
      "times": 3,
      "children": [
        { "type": "repts", "name": "Sentadilla", "weight": 45, "weightUnit": "lb", "minAmount": 10, "maxAmount": 15 },
        { "type": "rest", "durationSeconds": 60 }
      ]
    },
    { "type": "countdown", "name": "Plancha", "durationSeconds": 30 }
  ]
}
```

- `frequency`: `daily` o `weekly`. `weekdays`: `MO`, `TU`, `WE`, `TH`, `FR`, `SA`, `SU`.
- `weightUnit`: `kg` o `lb`. Es obligatoria cuando hay `weight`.
- Opcionales: `exerciseSlug` (ejercicio de la lista de `src/exercises/`), `description`, `notes`, `weight`, `interval`, `endDate` y, si es diaria, `weekdays`.

## Idiomas

Un archivo JSON por idioma en `src/languages/`. Solo se carga en memoria el idioma activo.
Se elige en **Ajustes**. Al abrir se usa el último elegido o, si no hay, el del teléfono (español si no
está disponible).

- **Agregar un texto:** sumar la clave en todos los JSON y usarla con `t('key')` de `useLanguage()`.
  Los valores variables van entre llaves: `"Editar {title}"`.
- **Agregar un idioma:** copiar `es.json` (por ejemplo a `pt.json`), traducirlo y sumarlo a
  `loaders` en `src/languages/language.ts`. Si falta un texto, `npm run build` falla.

## Créditos

Exercise data by [RepDB](https://repdb.co)

En la app, el crédito está en **Acerca de** (menú **⋮** de la lista de rutinas).

Los ejercicios (`src/exercises/free.json`) son los del plan gratuito de RepDB. Su licencia exige que este crédito siga visible y no permite redistribuir los datos
como dataset.

