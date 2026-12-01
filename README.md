# DGS — Debt Graph Splitter

Motor client-side para dividir gastos y simplificar deudas entre varias personas. La aplicación calcula balances exactos en centavos, reduce el grafo de pagos y mantiene el estado en el navegador sin backend.

## Características

- React 19, TypeScript estricto y Vite.
- Interfaz responsive construida con Tailwind CSS y Lucide.
- División equitativa con manejo correcto de centavos indivisibles.
- Simplificación determinista de pagos entre acreedores y deudores.
- Persistencia local automática.
- Estado compartible mediante un parámetro URL Base64 URL-safe.
- Validación estructural antes de restaurar enlaces o datos locales.
- Soporte para BOB, USD y EUR.

## Desarrollo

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

En Cloudflare Pages, conecta el repositorio de GitHub y usa:

- **Package manager:** pnpm (detectado por `pnpm-lock.yaml`)
- **Build command:** `pnpm build`
- **Build output:** `dist`
- **Preset:** Vite

Producción: [https://debt-splitter.pages.dev](https://debt-splitter.pages.dev)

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
├── services/         # Motor de deuda y codec de estado URL
├── types/            # Contratos del libro
└── App.tsx           # Composición de la experiencia
```

## Privacidad

No hay servidor de aplicación, cuentas ni base de datos. Los gastos permanecen en el dispositivo y solo salen de él cuando el usuario copia y comparte explícitamente una URL con estado.
