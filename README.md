# Aplikar Moda

Tienda online de ropa femenina **hecha a tu medida**: corsets, vestidos, tops, boleros, chales, polos y faldas. La clienta puede elegir talla y color, o dejar sus medidas para que la prenda se ajuste a ella. El pago se coordina con métodos locales de Perú (Yape, Plin, transferencia o tarjeta) y por WhatsApp.

**Demo:** [aplikar-moda-demo.vercel.app](https://aplikar-moda-demo.vercel.app)

![Página de inicio de Aplikar Moda](docs/screenshots/inicio.webp)

---

## Funcionalidades

### Tienda

- **Inicio** con portada, colecciones por categoría y prendas favoritas.
- **Catálogo** con buscador y filtros por categoría (Corsets, Vestidos, Tops, Boleros, Chales, Polos, Faldas).
- **Ficha de producto** con selección de color y talla, stock por variante y etiqueta **"A la medida"** en las prendas personalizables.
- **Bolsa de compras** lateral para revisar cantidades, eliminar prendas y elegir entre comprar online o pedir por WhatsApp.
- **Checkout** con datos de entrega, campo de medidas (busto, cintura, cadera, largo), notas y método de pago.
- **Confirmación del pedido** con un código único (por ejemplo `AK-A20848`), instrucciones de pago y botón para enviar la constancia por WhatsApp.
- Diseño **responsive**, pensado primero para el celular.

### Panel de administración (`/admin`)

- Acceso protegido con correo y contraseña. Solo se permite **una cuenta de dueña**: la primera que se registra en `/ingresar`; después el registro queda cerrado.
- Crear, editar y eliminar productos.
- Administrar variantes (talla, color y stock).
- Revisar pedidos y cambiar su estado: `pendiente`, `pagado`, `en confección`, `enviado`, `entregado` o `cancelado`.

### Seguridad

- El total del pedido se **recalcula en el servidor** con los precios de la base de datos; el precio que envía el navegador no se usa.
- Las cantidades se validan por prenda (máximo 10) y por pedido (máximo 30 unidades), y se comprueba que haya stock.
- Todas las entradas del formulario se validan y se recortan en el servidor.

---

## Capturas

| Catálogo | Ficha de producto |
| --- | --- |
| ![Prendas favoritas en el catálogo](docs/screenshots/catalogo.webp) | ![Ficha del corset de encaje negro con selección de talla y color](docs/screenshots/producto.webp) |

| Bolsa de compras | Checkout |
| --- | --- |
| ![Bolsa lateral con dos prendas y subtotal](docs/screenshots/bolsa.webp) | ![Formulario para finalizar la compra con medidas y método de pago](docs/screenshots/compra.webp) |

**Confirmación del pedido**

![Página de agradecimiento con el código de pedido e instrucciones de pago por Yape o Plin](docs/screenshots/pedido.webp)

**Versión móvil**

<p>
  <img src="docs/screenshots/movil-inicio.webp" alt="Inicio en el celular" width="260" />
  <img src="docs/screenshots/movil-catalogo.webp" alt="Catálogo en el celular con buscador y filtros" width="260" />
</p>

---

## Tecnologías

| Área | Herramienta |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions) y React 19 |
| Estilos | Tailwind CSS v4 y componentes de shadcn/ui |
| Base de datos | [Neon](https://neon.tech) (PostgreSQL) con Drizzle ORM |
| Autenticación | [Better Auth](https://better-auth.com) con correo y contraseña |
| Despliegue | [Vercel](https://vercel.com) |

---

## Estructura del proyecto

```
app/
  (store)/              Tienda: inicio, tienda, producto, checkout, pedido
  admin/                Panel de administración (productos y pedidos)
  ingresar/             Inicio de sesión de la dueña
  actions/              Server Actions de pedidos y administración
  api/auth/             Endpoints de Better Auth
components/
  store/                Header, bolsa, tarjetas de producto, checkout
  admin/                Formularios del panel
  ui/                   Componentes de shadcn/ui
lib/
  db/                   Conexión y esquema de la base de datos
  auth.ts               Configuración de Better Auth
  store-config.ts       WhatsApp, Yape/Plin, cuentas bancarias y categorías
scripts/
  seed-products.mjs     Carga el catálogo de ejemplo
public/images/          Fotos de los productos
```

---

## Cómo ejecutarlo en local

**Requisitos:** Node.js 20 o superior, pnpm y una base de datos PostgreSQL (por ejemplo, Neon).

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/Santrax211/aplikar-moda-demo.git
   cd aplikar-moda-demo
   pnpm install
   ```

2. Crea un archivo `.env.local` con estas variables:

   ```bash
   DATABASE_URL="postgresql://usuario:contraseña@host/basededatos?sslmode=require"
   BETTER_AUTH_SECRET="genera-uno-con-openssl-rand-base64-32"
   BETTER_AUTH_URL="http://localhost:3000"
   ```

3. Crea las tablas del esquema (`lib/db/schema.ts`) en tu base de datos y carga el catálogo de ejemplo:

   ```bash
   node --env-file=.env.local scripts/seed-products.mjs
   ```

4. Inicia el servidor de desarrollo:

   ```bash
   pnpm dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000). Para entrar al panel, ve a `/ingresar` y crea la cuenta de la dueña.

---

## Personalización

Los datos de la tienda están en `lib/store-config.ts`. Antes de usarla de verdad, cambia los valores de ejemplo:

- `whatsappNumber`: número de WhatsApp con código de país (por ejemplo `51987654321`).
- `yapePlinNumber` y `yapePlinHolder`: número y titular de Yape/Plin.
- `bankAccounts`: cuentas BCP e Interbank con su CCI.
- `instagram`: enlace a la cuenta de Instagram.

---

## Despliegue

El proyecto está pensado para desplegarse en Vercel:

1. Importa el repositorio en Vercel.
2. Conecta una base de datos Neon (las variables `DATABASE_URL` se agregan solas) y agrega `BETTER_AUTH_SECRET`.
3. Si usas un dominio propio, agrégalo a `PRODUCTION_DOMAINS` en `lib/auth.ts` para que el inicio de sesión funcione en ese dominio.
