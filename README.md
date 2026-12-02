# DGS — Debt Group Splitter

Motor client-side para dividir gastos y simplificar deudas dentro de un grupo. La aplicación calcula balances exactos en centavos, reduce los pagos necesarios entre participantes y mantiene el estado en el navegador sin backend.

Proyecto de **The Lab — Pedro Carranza**, con el monograma oficial y un sistema visual coherente con la marca: azul técnico, acento naranja, tipografía Inter/Orbitron y lenguaje de terminal.

## Características

- React 19.3, TypeScript estricto y Vite 8.
- Interfaz responsive construida con Tailwind CSS y Lucide.
- Fuentes Inter y Orbitron autoalojadas, sin llamadas a servicios tipográficos externos.
- División equitativa con manejo correcto de centavos indivisibles.
- Simplificación determinista de pagos entre acreedores y deudores.
- Persistencia local automática.
- Estado compartible mediante un parámetro URL Base64 URL-safe.
- Validación estructural antes de restaurar enlaces o datos locales.
- Soporte para BOB, USD y EUR.

## Stack técnico

| Capa | Tecnología | Rol |
|---|---|---|
| Bundler | Vite 8 | Compilación y HMR de desarrollo |
| UI | React 19.3.1 + StrictMode | Renderizado declarativo por componentes |
| Tipado | TypeScript 7 — Strict Mode | Contratos estrictos sin `any` implícito |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) | Diseño responsive utility-first |
| Iconografía | Lucide React | Iconos consistentes y tree-shakeable |
| Linter | Oxlint | Análisis estático de React y TypeScript |
| Testing | Vitest 5 | Pruebas del motor de deuda y del codec URL |
| Package manager | pnpm 9 | Dependencias reproducibles mediante lockfile |

## Desarrollo

**Requisitos previos:** Node.js ≥ 22 · pnpm ≥ 9

```bash
pnpm install
pnpm dev
```

## Calidad

```bash
pnpm test
pnpm lint
pnpm build
```

## Configuración TypeScript

El proyecto habilita `strict`, `noUncheckedIndexedAccess` y `noImplicitAny` en `tsconfig.app.json`.

## Despliegue

El build es completamente estático:

```bash
pnpm build
```

La producción actual se publica con Wrangler sobre Cloudflare Pages. Para conectar despliegues automáticos desde GitHub, usa:

- **Package manager:** pnpm (detectado por `pnpm-lock.yaml`)
- **Build command:** `pnpm build`
- **Build output:** `dist`
- **Preset:** Vite

Producción: [https://dgs.pedrocarranza.com](https://dgs.pedrocarranza.com)

### Límite gratuito de Cloudflare Pages

- 500 builds por mes y 1 build concurrente.
- 100 proyectos por cuenta y 100 dominios personalizados por proyecto.
- Hasta 20.000 archivos por sitio.
- Hasta 25 MiB por archivo estático.
- Transferencia de assets estáticos sin cuota adicional.

Los despliegues conservados incluyen los 100 más recientes y el despliegue de producción actual; el resto se mantiene durante 30 días. DGS es una SPA estática, por lo que no consume Pages Functions ni cuota diaria de Workers.

## Estructura

```text
src/
├── components/       # Gestión de participantes, gastos y liquidaciones
├── hooks/            # Persistencia local reutilizable
├── lib/              # Formatos y utilidades de presentación
├── services/         # Motor de deuda y codec de estado URL
├── types/            # Contratos del libro
└── App.tsx           # Composición de la experiencia
```

## Privacidad

No hay servidor de aplicación, cuentas ni base de datos. Los gastos permanecen en el dispositivo y solo salen de él cuando el usuario copia y comparte explícitamente una URL con estado.

## Contribución

Este repositorio sigue el estándar de flujo de trabajo de [pedrocarranza.com](https://pedrocarranza.com). Los pull requests deben pasar `pnpm lint && pnpm test && pnpm build` sin advertencias antes de ser considerados para revisión.

---

<sub>**DGS — Debt Group Splitter** · Desarrollado por [Pedro Carranza](https://pedrocarranza.com) · Licencia MIT</sub>
