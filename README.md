<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<h1 align="center">Products Microservice</h1>

<p align="center">
  Microservicio de productos construido con NestJS, comunicación TCP y base de datos SQLite mediante Prisma ORM.
  Forma parte de la arquitectura de microservicios del proyecto <strong>products-app</strong>.
</p>

---

## ¿Qué es esto?

Este servicio **NO expone una API HTTP**. Es un **microservicio TCP** que escucha mensajes enviados por un API Gateway u otro microservicio. Utiliza el patrón de mensajería de NestJS (`@MessagePattern`) para procesar operaciones CRUD sobre productos.

### Stack tecnológico

| Tecnología | Uso |
|---|---|
| NestJS | Framework principal |
| TypeScript | Lenguaje |
| `@nestjs/microservices` | Transporte TCP |
| Prisma ORM | Acceso a base de datos |
| SQLite | Base de datos local |
| `class-validator` | Validación de payloads |
| `joi` | Validación de variables de entorno |

---

## Estructura del proyecto

```
src/
├── main.ts                  # Bootstrap: crea el microservicio TCP
├── app.module.ts            # Módulo raíz
├── prisma.service.ts        # Cliente Prisma inyectable
├── config/
│   └── envs.ts              # Validación y exportación de variables de entorno
├── common/
│   └── dto/
│       └── pagination.dto.ts  # DTO reutilizable de paginación
└── products/
    ├── products.module.ts
    ├── products.controller.ts  # Escucha los MessagePatterns TCP
    ├── products.service.ts     # Lógica de negocio
    └── dto/
        ├── create-product.dto.ts
        └── update-product.dto.ts

prisma/
├── schema.prisma            # Modelo de base de datos
└── migrations/              # Historial de migraciones SQL
```

---

## Modelo de datos

```prisma
model Product {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  price     Float
  available Boolean  @default(true)   // false = eliminado (soft delete)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

> **Soft delete**: los productos nunca se eliminan físicamente de la base de datos. El campo `available` se establece en `false` cuando se "elimina" un producto.

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3001
```

| Variable | Tipo | Requerida | Descripción |
|---|---|---|---|
| `PORT` | `number` | ✅ | Puerto TCP en el que escucha el microservicio |

> La validación de variables se hace con `joi` al arrancar. Si falta alguna, la app lanza un error inmediatamente.

---

## Instalación y ejecución

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar la base de datos

```bash
# Ejecutar las migraciones de Prisma
npx prisma migrate dev

# Si solo quieres regenerar el cliente de Prisma (sin migrar)
npx prisma generate
```

### 3. Levantar el microservicio

```bash
# Modo desarrollo (con hot reload)
npm run start:dev

# Modo producción
npm run start:prod
```

Al iniciar correctamente verás en consola:
```
[Main] Products Microservice running on port: 3001
```

---

## Message Patterns (API interna del microservicio)

Este microservicio **no tiene rutas HTTP**. Se comunica mediante mensajes TCP. El cliente (API Gateway) envía un objeto con `cmd` y un `payload`.

### `createProduct`

Crea un nuevo producto.

```typescript
// Payload enviado al microservicio
{ cmd: 'createProduct' }

// Datos (payload)
{
  name: string,   // requerido, único
  price: number   // requerido, >= 0, máximo 2 decimales
}

// Respuesta
{
  id: number,
  name: string,
  price: number,
  available: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

### `findAllProducts`

Retorna todos los productos con paginación.

```typescript
{ cmd: 'findAllProducts' }

// Payload (todos opcionales)
{
  page?: number,   // default: 1
  limit?: number   // default: 10
}

// Respuesta
{
  data: Product[],
  meta: {
    totalPages: number,
    page: number,
    lastPage: number
  }
}
```

> Lanza `BadRequestException` si `page` supera `lastPage`.

---

### `findOneProduct`

Busca un producto por su ID.

```typescript
{ cmd: 'findOneProduct' }

// Payload
{ id: number }

// Respuesta: Product | NotFoundException
```

---

### `updateProduct`

Actualiza los campos de un producto existente. Todos los campos son opcionales excepto `id`.

```typescript
{ cmd: 'updateProduct' }

// Payload
{
  id: number,      // requerido
  name?: string,
  price?: number
}

// Respuesta: Product actualizado
```

---

### `deleteProduct`

Realiza un **soft delete**: establece `available = false` en lugar de eliminar el registro.

```typescript
{ cmd: 'deleteProduct' }

// Payload
{ id: number }

// Respuesta
"Product {name} is deleted."
```

---

## Scripts disponibles

```bash
npm run start:dev     # Desarrollo con hot reload
npm run start:prod    # Producción (requiere build previo)
npm run build         # Compila el proyecto a /dist
npm run lint          # Linter con ESLint
npm run test          # Tests unitarios
npm run test:cov      # Tests con cobertura
```

---

## ¿Cómo conectar este microservicio?

Desde un API Gateway u otro servicio NestJS, te conectas así:

```typescript
// En el módulo del cliente
ClientsModule.register([
  {
    name: 'PRODUCTS_SERVICE',
    transport: Transport.TCP,
    options: {
      host: 'localhost',
      port: 3001,
    },
  },
])

// Para enviar un mensaje
this.client.send({ cmd: 'findAllProducts' }, { page: 1, limit: 10 })
```

---

<div align="center">

Desarrollado con ❤️ por [Errold Núñez](https://www.linkedin.com/in/errold-n%C3%BA%C3%B1ez-s%C3%A1nchez) · Costa Rica 🇨🇷

[![GitHub](https://img.shields.io/badge/GitHub-Errold146-181717?logo=github&style=flat-square)](https://github.com/Errold146)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-ErroldNúñezS-0A66C2?logo=linkedin&style=flat-square)](https://linkedin.com/in/errold-n%C3%BA%C3%B1ez-s%C3%A1nchez)
[![Email](https://img.shields.io/badge/Email-errold222@gmail.com-D14836?logo=gmail&style=flat-square)](mailto:errold222@gmail.com)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-+506_7802_7211-25D366?logo=whatsapp&logoColor=white&style=flat-square)](https://wa.me/50678027211)

</div>
