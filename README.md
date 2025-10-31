# Clean Architecture Project

Pequeño ejemplo de arquitectura limpia (Domain, Application, Infrastructure) en TypeScript.
Está pensado para desarrollo y tests locales — usa adaptadores en memoria y no realiza IO real.

## Estructura principal

- `src/domain` — Value Objects, Entidades y Eventos de dominio
- `src/application` — Puertos (interfaces), DTOs y casos de uso
- `src/infraestructure` — Adaptadores (in-memory, HTTP controllers, pricing, event bus)
- `src/shared` — utilidades compartidas (ej. `Result<T, E>`, `health`)
- `tests` — tests unitarios y de aceptación (Vitest)

## Requisitos

- Node.js >= 18 (recomendado)
- npm

## Instalación

Desde la raíz del proyecto:

```powershell
npm install
```

## Scripts disponibles

- `npm run dev` — arranca el servidor en modo desarrollo (auto-reload)
- `npm start` — arranca el servidor (producción)
- `npm run build` — compila TypeScript (emite .d.ts en `dist` según config)
- `npm test` — ejecuta la suite de tests con Vitest

Ejemplo (PowerShell):

```powershell
npm run dev
# o
npm start
```

## Endpoints HTTP

El servidor expone rutas básicas bajo `/api/orders`:

- Crear orden

  POST /api/orders

  Body JSON:
  ```json
  { "orderId": "ORD-001", "customerId": "CUST-001" }
  ```

- Añadir item a orden

  POST /api/orders/:orderId/items

  Body JSON:
  ```json
  { "productId": "LAPTOP-001", "quantity": 2 }
  ```

Ejemplo con curl (PowerShell):

```powershell
curl -X POST http://localhost:3000/api/orders -H "Content-Type: application/json" -d '{"orderId":"ORD-001","customerId":"CUST-001"}'

curl -X POST http://localhost:3000/api/orders/ORD-001/items -H "Content-Type: application/json" -d '{"productId":"LAPTOP-001","quantity":2}'
```

## Tests

Los tests usan Vitest. Para ejecutarlos:

```powershell
npm test
```

Rutas de tests:
- Unit: `tests/domain` (Value Objects y Entities)
- Acceptance: `tests/acceptance` (uso de adaptadores en memoria)

Nota: el proyecto usa alias de TypeScript (`@domain/*`, `@application/*`, `@infraestructure/*`, `@shared/*`). Vitest está configurado para resolverlos mediante `vitest.config.ts`.

## Adaptadores incluidos

- `InMemoryOrderRepository` — almacenamiento en memoria para pruebas
- `StaticPricingService` — precios estáticos configurables
- `NoopEventBus` / EventBus de desarrollo — imprime eventos en consola

Estos adaptadores permiten ejecutar los casos de uso y tests sin dependencias externas.

## Buenas prácticas y siguientes pasos

- Añadir tests adicionales (controladores HTTP, más casos de uso)
- Agregar validaciones más estrictas y middlewares en la capa HTTP
- Reemplazar adaptadores en memoria por implementaciones reales al desplegar

## Troubleshooting

- Si ves errores de import relativos a extensiones (`.ts` / `.js`) o rutas alias, asegúrate de:
  - Ejecutar `npm install` y que tu editor use `tsconfig.json` del proyecto
  - `tsconfig.json` contiene las rutas (`paths`) y `baseUrl` configuradas
  - Vitest usa `vitest.config.ts` para resolver alias (ya incluido)

Si algo no funciona, pega la salida del comando que ejecutaste y lo reviso.

---

Desarrollado como ejemplo didáctico de Clean Architecture y DDD en TypeScript.
