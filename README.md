# 🛒 Order Email Parser — Tiendanube & Tienda Negocio

> API REST que recibe el cuerpo de un email de confirmación de compra (HTML o texto plano) y devuelve un JSON estructurado y limpio, listo para ser almacenado en bases de datos externas como Notion vía Make (Integromat).

---

## ¿Para qué sirve?

Cuando una tienda recibe una venta, plataformas como **Tiendanube** o **Tienda Negocio** envían un email de confirmación con los datos del pedido. Esta API parsea ese email y extrae toda la información relevante en un JSON normalizado, eliminando la necesidad de procesar el HTML crudo en los pasos siguientes de la automatización.

El JSON resultante es consumido por **Make (Integromat)** para guardar automáticamente cada orden en una base de datos de **Notion**.

---

## 🔄 Flujo de la automatización

```
Email de confirmación (Tiendanube / Tienda Negocio)
        ↓
    Make recibe el email
        ↓
    POST a esta API con el cuerpo del email
        ↓
    Parser extrae y normaliza los datos
        ↓
    JSON limpio como respuesta
        ↓
    Make guarda la info en Notion
```

---

## 🛠️ Tecnologías

| Tecnología | Descripción |
|---|---|
| **Node.js** | Entorno de ejecución |
| **Express** | Framework para la API REST |
| **Cheerio** | Parseo del HTML del email (Tiendanube) |
| **Regex** | Extracción de datos de texto plano (Tienda Negocio) |

---

## 📦 Instalación y uso

### Prerrequisitos

- [Node.js](https://nodejs.org/) (v18 o superior)
- [npm](https://www.npmjs.com/)

### 1. Clonar el repositorio

```bash
git clone https://github.com/francovaldez99/<nombre-del-repo>.git
cd <nombre-del-repo>
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Iniciar el servidor

```bash
npm start
```

---

## 🔌 Endpoints

### `POST /formatertiendanube`

Parsea un email HTML de **Tiendanube** y devuelve los datos de la orden estructurados.

**Body (JSON):**

```json
{
  "Users": "<html>...cuerpo del email de Tiendanube...</html>"
}
```

---

### `POST /formatertiendanegocio`

Parsea un email en texto plano de **Tienda Negocio** y devuelve los datos de la orden estructurados.

**Body (JSON):**

```json
{
  "Users": "Hola Franco\nNueva venta #1234\n..."
}
```

---

### Respuesta (ambos endpoints)

Ambos endpoints devuelven el mismo esquema JSON normalizado:

```json
{
  "comprador": "Franco Valdez",
  "numeroOrden": "1234",
  "contacto": {
    "email": "comprador@mail.com",
    "nombre": "Franco Valdez",
    "dni": "12345678",
    "telefono": "1123456789"
  },
  "envio": {
    "peso": "1kg",
    "medioEnvio": "Correo Argentino",
    "direccion": "Av. Siempreviva",
    "numero": "742",
    "localidad": "Springfield",
    "ciudad": "Buenos Aires",
    "codigoPostal": "1414",
    "provincia": "Buenos Aires"
  },
  "productos": [
    {
      "producto": "Nombre del producto",
      "precio": "$12000",
      "subtotal": "$12000",
      "sku": "SKU-001"
    }
  ],
  "total": "$12000",
  "metodoPago": "Mercado Pago",
  "estado": "Aprobado"
}
```

> ℹ️ Los productos se expanden por cantidad — si se compraron 3 unidades de un producto, aparecerán 3 entradas individuales en el array.

---

## ☁️ Deploy

Compatible con plataformas serverless como **Render** o **Railway**. Al estar pensado para integrarse con Make (Integromat), el endpoint debe ser accesible públicamente.

---

## 👤 Autor

**Franco Valdez**
- GitHub: [@francovaldez99](https://github.com/francovaldez99)
