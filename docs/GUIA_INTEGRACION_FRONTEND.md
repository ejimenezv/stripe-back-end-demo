# Guía de Integración Frontend - Stripe Backend Demo

## Tabla de Contenidos

1. [Introducción](#1-introducción)
2. [Configuración Inicial](#2-configuración-inicial)
3. [Endpoints Disponibles](#3-endpoints-disponibles)
4. [Flujos de Integración](#4-flujos-de-integración)
5. [Tarjetas de Prueba de Stripe](#5-tarjetas-de-prueba-de-stripe)
6. [Ejemplos de Código Completos](#6-ejemplos-de-código-completos)
7. [Escenarios de Prueba](#7-escenarios-de-prueba)
8. [Solución de Problemas Comunes](#8-solución-de-problemas-comunes)
9. [Preguntas Frecuentes (FAQ)](#9-preguntas-frecuentes-faq)
10. [Glosario de Términos](#10-glosario-de-términos)

---

## 1. Introducción

### 1.1 Descripción del Proyecto

El **Stripe Backend Demo** es una API backend ligera y containerizada que integra el sistema de procesamiento de pagos de Stripe. Esta API sirve como un mock de desarrollo para que los equipos de frontend puedan probar flujos de pago mientras el backend de producción está en desarrollo.

**Características principales:**
- Pagos con tarjeta de crédito/débito
- Pagos por transferencia bancaria (SPEI)
- Gestión de clientes
- Gestión de métodos de pago
- Soporte para autenticación 3D Secure

### 1.2 Arquitectura General

```
┌─────────────────┐     ┌─────────────────────┐     ┌─────────────────┐
│                 │     │                     │     │                 │
│    FRONTEND     │────▶│   Backend Demo      │────▶│   Stripe API    │
│  (Tu aplicación)│     │   (localhost:3000)  │     │   (api.stripe)  │
│                 │◀────│                     │◀────│                 │
└─────────────────┘     └─────────────────────┘     └─────────────────┘
        │
        │ Stripe.js
        ▼
┌─────────────────┐
│  Stripe Elements│
│  (UI de tarjeta)│
└─────────────────┘
```

### 1.3 Flujo General de Pagos

1. **Crear Cliente**: Registrar al usuario en Stripe
2. **Agregar Método de Pago**: Vincular una tarjeta al cliente
3. **Procesar Pago**: Cobrar al cliente
4. **Manejar Resultado**: Mostrar éxito, error o 3D Secure

### 1.4 Requisitos Previos

- Node.js instalado (para desarrollo local)
- Backend Demo ejecutándose en `http://localhost:3000`
- Stripe.js cargado en tu frontend
- Conocimientos básicos de JavaScript y APIs REST

---

## 2. Configuración Inicial

### 2.1 Obtener la Clave Pública de Stripe (Publishable Key)

1. Ve a [https://dashboard.stripe.com](https://dashboard.stripe.com)
2. Inicia sesión o crea una cuenta
3. Asegúrate de estar en **modo de prueba** (toggle en la esquina superior derecha)
4. Ve a **Developers → API keys**
5. Copia la **Publishable key** (empieza con `pk_test_`)

> ⚠️ **Importante**: Nunca uses claves de producción (`pk_live_`) en desarrollo.

### 2.2 Instalación de Stripe.js

**Opción 1: Script directo (recomendado)**

Agrega esto en el `<head>` de tu HTML:

```html
<script src="https://js.stripe.com/v3/"></script>
```

**Opción 2: NPM (para proyectos con bundler)**

```bash
npm install @stripe/stripe-js
```

```javascript
import { loadStripe } from '@stripe/stripe-js';
const stripe = await loadStripe('pk_test_TU_CLAVE_PUBLICA');
```

### 2.3 Configuración del Cliente Stripe

```javascript
// Inicializar Stripe con tu clave pública
const stripe = Stripe('pk_test_TU_CLAVE_PUBLICA');

// Crear una instancia de Elements para formularios de pago
const elements = stripe.elements();
```

### 2.4 URLs del Backend Demo

| Entorno | URL Base |
|---------|----------|
| Local | `http://localhost:3000` |
| Docker | `http://localhost:3000` |

```javascript
// Configuración recomendada
const API_BASE_URL = 'http://localhost:3000';

// Función helper para hacer peticiones
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  return response.json();
}
```

---

## 3. Endpoints Disponibles

### 3.1 Health Check

#### `GET /health`
Verificar que la API está funcionando.

**Respuesta:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

---

### 3.2 Gestión de Clientes

#### `POST /api/customers`
Crear un nuevo cliente en Stripe.

**Request:**
```json
{
  "email": "cliente@ejemplo.com",
  "name": "Juan Pérez",
  "metadata": {
    "source": "frontend-test"
  }
}
```

**Respuesta Exitosa (201):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_xxxxxxxxxxxxx",
    "email": "cliente@ejemplo.com",
    "name": "Juan Pérez",
    "created": 1705312200
  }
}
```

**Errores Posibles:**
| Código | Descripción |
|--------|-------------|
| 400 | Falta el campo email (requerido) |
| 500 | Error en la API de Stripe |

---

#### `GET /api/customers/:customerId`
Obtener detalles de un cliente.

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_xxxxxxxxxxxxx",
    "email": "cliente@ejemplo.com",
    "name": "Juan Pérez",
    "payment_methods": []
  }
}
```

**Errores Posibles:**
| Código | Descripción |
|--------|-------------|
| 404 | Cliente no encontrado |
| 500 | Error en la API de Stripe |

---

### 3.3 Métodos de Pago

#### `POST /api/customers/:customerId/payment-methods`
Vincular un método de pago a un cliente.

> ⚠️ **Nota**: Este endpoint es solo para pruebas. En producción, nunca envíes datos de tarjeta a tu servidor.

**Request:**
```json
{
  "type": "card",
  "card": {
    "number": "4242424242424242",
    "exp_month": 12,
    "exp_year": 2025,
    "cvc": "123"
  }
}
```

**Respuesta Exitosa (201):**
```json
{
  "success": true,
  "paymentMethod": {
    "id": "pm_xxxxxxxxxxxxx",
    "type": "card",
    "card": {
      "brand": "visa",
      "last4": "4242",
      "exp_month": 12,
      "exp_year": 2025
    }
  }
}
```

---

#### `POST /api/payment-methods/create-setup-intent`
Crear un SetupIntent para recolectar métodos de pago de forma segura (RECOMENDADO).

**Request:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx"
}
```

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "setupIntent": {
    "id": "seti_xxxxxxxxxxxxx",
    "client_secret": "seti_xxxxxxxxxxxxx_secret_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

---

#### `GET /api/customers/:customerId/payment-methods`
Listar todos los métodos de pago de un cliente.

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "paymentMethods": [
    {
      "id": "pm_xxxxxxxxxxxxx",
      "type": "card",
      "card": {
        "brand": "visa",
        "last4": "4242"
      }
    }
  ]
}
```

---

### 3.4 Pagos con Tarjeta

#### `POST /api/payments/card`
Procesar un pago con tarjeta.

**Request:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx",
  "paymentMethodId": "pm_xxxxxxxxxxxxx",
  "currency": "mxn",
  "description": "Pago de Sesión de Terapia"
}
```

**Respuesta - Pago Exitoso (200):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn",
    "paymentMethod": "pm_xxxxxxxxxxxxx"
  }
}
```

**Respuesta - Requiere 3D Secure (200):**
```json
{
  "success": true,
  "requiresAction": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_action",
    "clientSecret": "pi_xxxxxxxxxxxxx_secret_xxxxxxxxxxxxx",
    "nextAction": {
      "type": "use_stripe_sdk",
      "redirectUrl": "https://hooks.stripe.com/..."
    }
  }
}
```

**Respuesta - Pago Rechazado (200):**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "insufficient_funds",
    "message": "Your card has insufficient funds."
  },
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

---

#### `POST /api/payments/card/confirm`
Confirmar un pago después de la autenticación 3D Secure.

**Request:**
```json
{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

---

### 3.5 Pagos por Transferencia Bancaria

#### `POST /api/payments/bank-transfer`
Crear un pago por transferencia bancaria (genera instrucciones).

**Request:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx",
  "currency": "mxn",
  "description": "Pago de Sesión de Terapia"
}
```

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_action",
    "amount": 43500,
    "currency": "mxn",
    "nextAction": {
      "type": "display_bank_transfer_instructions",
      "bankTransferInstructions": {
        "type": "spei",
        "reference": "STRIPE-PI-XXXXX",
        "clabe": "646180111812345678",
        "bank": "STP"
      }
    }
  },
  "expiresAt": "2024-01-22T10:30:00.000Z"
}
```

---

#### `POST /api/payments/bank-transfer/simulate-success`
Simular una transferencia bancaria exitosa (SOLO MODO PRUEBA).

**Request:**
```json
{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

---

### 3.6 Información del Producto

#### `GET /api/product`
Obtener información del producto configurado.

**Respuesta Exitosa (200):**
```json
{
  "success": true,
  "product": {
    "id": "therapy_session",
    "name": "Therapy Session",
    "prices": {
      "mxn": {
        "amount": 43500,
        "formatted": "$435.00 MXN"
      },
      "usd": {
        "amount": 2300,
        "formatted": "$23.00 USD"
      }
    }
  }
}
```

---

## 4. Flujos de Integración

### 4.1 Flujo de Pago con Tarjeta (Exitoso)

Este es el flujo más común para procesar un pago con tarjeta.

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ Crear   │───▶│ Crear   │───▶│ Procesar│───▶│ Mostrar │
│ Cliente │    │ Método  │    │ Pago    │    │ Éxito   │
└─────────┘    └─────────┘    └─────────┘    └─────────┘
```

#### Paso 1: Crear Cliente

```javascript
async function crearCliente(email, nombre) {
  const response = await fetch('http://localhost:3000/api/customers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email,
      name: nombre,
      metadata: { source: 'mi-app-frontend' }
    })
  });

  const data = await response.json();

  if (data.success) {
    console.log('Cliente creado:', data.customer.id);
    return data.customer;
  } else {
    throw new Error(data.error.message);
  }
}
```

#### Paso 2: Crear Método de Pago

**Opción A: Para desarrollo (enviar datos al backend)**

```javascript
async function crearMetodoPago(customerId, cardData) {
  const response = await fetch(
    `http://localhost:3000/api/customers/${customerId}/payment-methods`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'card',
        card: {
          number: cardData.number,
          exp_month: cardData.expMonth,
          exp_year: cardData.expYear,
          cvc: cardData.cvc
        }
      })
    }
  );

  const data = await response.json();

  if (data.success) {
    console.log('Método de pago creado:', data.paymentMethod.id);
    return data.paymentMethod;
  } else {
    throw new Error(data.error.message);
  }
}
```

**Opción B: Recomendada (usar Stripe Elements + SetupIntent)**

```javascript
// Ver sección 6.1 para implementación completa con Stripe Elements
```

#### Paso 3: Procesar Pago

```javascript
async function procesarPago(customerId, paymentMethodId, currency = 'mxn') {
  const response = await fetch('http://localhost:3000/api/payments/card', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerId: customerId,
      paymentMethodId: paymentMethodId,
      currency: currency,
      description: 'Pago de Sesión de Terapia'
    })
  });

  const data = await response.json();
  return data;
}
```

#### Paso 4: Mostrar Confirmación

```javascript
async function manejarPago(customerId, paymentMethodId) {
  try {
    const resultado = await procesarPago(customerId, paymentMethodId);

    if (resultado.success && resultado.payment.status === 'succeeded') {
      mostrarExito('¡Pago procesado exitosamente!');
    } else if (resultado.requiresAction) {
      // Manejar 3D Secure (ver sección 4.2)
      await manejar3DSecure(resultado);
    } else if (!resultado.success) {
      mostrarError(traducirError(resultado.error.code));
    }
  } catch (error) {
    mostrarError('Error de conexión. Intenta de nuevo.');
  }
}
```

#### Ejemplo Completo

```javascript
// Flujo completo de pago
async function realizarPagoCompleto(email, nombre, cardData) {
  try {
    // 1. Crear cliente
    const cliente = await crearCliente(email, nombre);

    // 2. Crear método de pago
    const metodoPago = await crearMetodoPago(cliente.id, cardData);

    // 3. Procesar pago
    const resultado = await procesarPago(cliente.id, metodoPago.id);

    // 4. Manejar resultado
    if (resultado.success && resultado.payment.status === 'succeeded') {
      return {
        exito: true,
        mensaje: '¡Pago procesado exitosamente!',
        transaccionId: resultado.payment.id
      };
    } else if (resultado.requiresAction) {
      return {
        exito: false,
        requiere3DS: true,
        clientSecret: resultado.payment.clientSecret
      };
    } else {
      return {
        exito: false,
        mensaje: traducirError(resultado.error.code)
      };
    }
  } catch (error) {
    return {
      exito: false,
      mensaje: error.message
    };
  }
}
```

---

### 4.2 Flujo de Pago con 3D Secure

#### ¿Qué es 3D Secure?

3D Secure (también conocido como "Verified by Visa" o "Mastercard SecureCode") es un protocolo de seguridad que agrega una capa adicional de autenticación para pagos en línea. El banco del tarjetahabiente puede requerir que el usuario verifique su identidad mediante:

- Código SMS
- Aplicación bancaria
- Contraseña
- Biometría

#### ¿Cuándo se requiere?

- Transacciones de alto riesgo
- Políticas del banco emisor
- Regulaciones (PSD2 en Europa, SCA)
- Ciertas tarjetas de prueba de Stripe

#### Flujo de 3D Secure

```
┌─────────┐   ┌─────────┐   ┌─────────────┐   ┌─────────┐   ┌─────────┐
│ Procesar│──▶│ Detectar│──▶│ Mostrar     │──▶│ Confirmar│──▶│ Mostrar │
│ Pago    │   │ requires│   │ Modal 3DS   │   │ Pago     │   │ Resultado│
│         │   │ _action │   │ (Stripe.js) │   │          │   │          │
└─────────┘   └─────────┘   └─────────────┘   └─────────┘   └─────────┘
```

#### Implementación Completa

```javascript
// Inicializar Stripe (hacer esto una vez al cargar la página)
const stripe = Stripe('pk_test_TU_CLAVE_PUBLICA');

async function procesarPagoConManejo3DS(customerId, paymentMethodId) {
  // Paso 1: Intentar procesar el pago
  const response = await fetch('http://localhost:3000/api/payments/card', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerId,
      paymentMethodId,
      currency: 'mxn'
    })
  });

  const resultado = await response.json();

  // Paso 2: Verificar si requiere 3D Secure
  if (resultado.requiresAction) {
    console.log('Requiere autenticación 3D Secure');

    // Paso 3: Manejar 3D Secure con Stripe.js
    const { error, paymentIntent } = await stripe.handleCardAction(
      resultado.payment.clientSecret
    );

    if (error) {
      // El usuario canceló o falló la autenticación
      return {
        exito: false,
        mensaje: 'La autenticación fue cancelada o falló. Por favor intenta de nuevo.'
      };
    }

    // Paso 4: Confirmar el pago en el backend
    const confirmResponse = await fetch(
      'http://localhost:3000/api/payments/card/confirm',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id
        })
      }
    );

    const confirmResult = await confirmResponse.json();

    // Paso 5: Retornar resultado final
    if (confirmResult.success && confirmResult.payment.status === 'succeeded') {
      return {
        exito: true,
        mensaje: '¡Pago procesado exitosamente!',
        transaccionId: confirmResult.payment.id
      };
    } else {
      return {
        exito: false,
        mensaje: 'El pago no pudo ser completado después de la autenticación.'
      };
    }
  }

  // Pago exitoso sin 3D Secure
  if (resultado.success && resultado.payment.status === 'succeeded') {
    return {
      exito: true,
      mensaje: '¡Pago procesado exitosamente!',
      transaccionId: resultado.payment.id
    };
  }

  // Pago rechazado
  if (!resultado.success) {
    return {
      exito: false,
      mensaje: traducirError(resultado.error.code, resultado.error.declineCode)
    };
  }
}
```

---

### 4.3 Flujo de Pago Rechazado

#### Tipos de Rechazos y sus Códigos

| Código | Tipo | Descripción |
|--------|------|-------------|
| `card_declined` | Genérico | Rechazo general de la tarjeta |
| `insufficient_funds` | Fondos | No hay fondos suficientes |
| `lost_card` | Seguridad | Tarjeta reportada como perdida |
| `stolen_card` | Seguridad | Tarjeta reportada como robada |
| `expired_card` | Validez | La tarjeta ha expirado |
| `incorrect_cvc` | Datos | CVC incorrecto |
| `incorrect_number` | Datos | Número de tarjeta incorrecto |
| `processing_error` | Sistema | Error al procesar |
| `fraudulent` | Seguridad | Posible fraude detectado |

#### Detectar y Mostrar Errores

```javascript
function traducirError(code, declineCode = null) {
  const mensajes = {
    'card_declined': 'Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta.',
    'insufficient_funds': 'Tu tarjeta no tiene fondos suficientes.',
    'lost_card': 'Esta tarjeta fue reportada como perdida. Contacta a tu banco.',
    'stolen_card': 'Esta tarjeta fue reportada como robada. Contacta a tu banco.',
    'expired_card': 'Tu tarjeta ha expirado. Por favor usa otra tarjeta.',
    'incorrect_cvc': 'El código de seguridad (CVC) es incorrecto.',
    'incorrect_number': 'El número de tarjeta es incorrecto.',
    'processing_error': 'Hubo un error procesando tu tarjeta. Intenta de nuevo.',
    'fraudulent': 'El pago fue bloqueado por seguridad. Contacta a tu banco.',
    'attach_failure': 'No se pudo vincular la tarjeta. Intenta de nuevo.'
  };

  // Usar declineCode si está disponible, si no usar code
  const errorKey = declineCode || code;
  return mensajes[errorKey] || 'Ocurrió un error con tu pago. Por favor intenta de nuevo.';
}

function manejarPagoRechazado(resultado) {
  const mensajeError = traducirError(
    resultado.error.code,
    resultado.error.declineCode
  );

  // Mostrar error al usuario
  mostrarMensajeError(mensajeError);

  // Opcional: Logging para debugging
  console.error('Pago rechazado:', {
    tipo: resultado.error.type,
    codigo: resultado.error.code,
    declineCode: resultado.error.declineCode,
    mensaje: resultado.error.message
  });

  // Habilitar reintento
  habilitarFormularioPago();
}
```

#### Manejo de Reintentos

```javascript
async function manejarPagoConReintento(customerId, paymentMethodId, maxReintentos = 3) {
  let intentos = 0;

  while (intentos < maxReintentos) {
    intentos++;

    const resultado = await procesarPago(customerId, paymentMethodId);

    if (resultado.success && resultado.payment.status === 'succeeded') {
      return { exito: true, resultado };
    }

    if (resultado.requiresAction) {
      // 3D Secure no es un error, manejarlo apropiadamente
      return { requiere3DS: true, resultado };
    }

    // Errores que NO se deben reintentar
    const erroresNoReintentables = [
      'insufficient_funds',
      'lost_card',
      'stolen_card',
      'expired_card',
      'fraudulent'
    ];

    const declineCode = resultado.error?.declineCode;
    if (erroresNoReintentables.includes(declineCode)) {
      return {
        exito: false,
        mensaje: traducirError(resultado.error.code, declineCode),
        noReintentar: true
      };
    }

    // Esperar antes de reintentar
    if (intentos < maxReintentos) {
      await new Promise(resolve => setTimeout(resolve, 1000 * intentos));
    }
  }

  return {
    exito: false,
    mensaje: 'No se pudo procesar el pago después de varios intentos.',
    noReintentar: true
  };
}
```

---

### 4.4 Flujo de Transferencia Bancaria

#### Flujo General

```
┌─────────────┐   ┌────────────────┐   ┌─────────────┐   ┌─────────────┐
│ Crear pago  │──▶│ Mostrar        │──▶│ Usuario     │──▶│ Verificar   │
│ transferencia│  │ instrucciones  │   │ transfiere  │   │ estado      │
│             │   │ (CLABE, ref)   │   │             │   │             │
└─────────────┘   └────────────────┘   └─────────────┘   └─────────────┘
```

#### Paso 1: Crear Pago por Transferencia

```javascript
async function crearPagoTransferencia(customerId) {
  const response = await fetch('http://localhost:3000/api/payments/bank-transfer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerId,
      currency: 'mxn',
      description: 'Pago de Sesión de Terapia'
    })
  });

  return await response.json();
}
```

#### Paso 2: Mostrar Instrucciones al Usuario

```javascript
function mostrarInstruccionesTransferencia(resultado) {
  const instrucciones = resultado.payment.nextAction.bankTransferInstructions;
  const monto = (resultado.payment.amount / 100).toFixed(2);
  const fechaExpiracion = new Date(resultado.expiresAt).toLocaleDateString('es-MX');

  const html = `
    <div class="instrucciones-transferencia">
      <h3>Instrucciones de Pago por Transferencia</h3>

      <div class="campo">
        <label>CLABE Interbancaria:</label>
        <span class="valor copiable">${instrucciones.clabe}</span>
        <button onclick="copiar('${instrucciones.clabe}')">Copiar</button>
      </div>

      <div class="campo">
        <label>Referencia:</label>
        <span class="valor copiable">${instrucciones.reference}</span>
        <button onclick="copiar('${instrucciones.reference}')">Copiar</button>
      </div>

      <div class="campo">
        <label>Banco Destino:</label>
        <span class="valor">${instrucciones.bank}</span>
      </div>

      <div class="campo">
        <label>Monto Exacto:</label>
        <span class="valor">$${monto} MXN</span>
      </div>

      <div class="advertencia">
        <p>⚠️ <strong>Importante:</strong></p>
        <ul>
          <li>Transfiere el monto exacto</li>
          <li>Usa la referencia proporcionada</li>
          <li>La transferencia expira el ${fechaExpiracion}</li>
        </ul>
      </div>
    </div>
  `;

  document.getElementById('contenedor-pago').innerHTML = html;

  // Guardar el paymentIntentId para verificar después
  localStorage.setItem('pendingPaymentId', resultado.payment.id);
}

function copiar(texto) {
  navigator.clipboard.writeText(texto);
  alert('Copiado al portapapeles');
}
```

#### Paso 3: Simular Transferencia (Solo Pruebas)

```javascript
async function simularTransferenciaExitosa(paymentIntentId) {
  const response = await fetch(
    'http://localhost:3000/api/payments/bank-transfer/simulate-success',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentIntentId })
    }
  );

  const resultado = await response.json();

  if (resultado.success) {
    console.log('Transferencia simulada exitosamente');
    return resultado;
  }

  throw new Error('Error al simular transferencia');
}
```

#### Paso 4: Verificar Estado del Pago

```javascript
async function verificarEstadoPago(paymentIntentId) {
  // Nota: Necesitarías un endpoint para obtener el estado del pago
  // Este es un ejemplo de cómo podrías implementar polling

  const verificar = async () => {
    const response = await fetch(
      `http://localhost:3000/api/payments/${paymentIntentId}/status`
    );
    return await response.json();
  };

  // Polling cada 30 segundos
  const intervalo = setInterval(async () => {
    const estado = await verificar();

    if (estado.payment.status === 'succeeded') {
      clearInterval(intervalo);
      mostrarExito('¡Tu pago ha sido recibido!');
    } else if (estado.payment.status === 'canceled') {
      clearInterval(intervalo);
      mostrarError('El pago ha expirado. Por favor crea uno nuevo.');
    }
  }, 30000);
}
```

---

## 5. Tarjetas de Prueba de Stripe

### 5.1 Tarjetas que Aprueban el Pago

Usa estas tarjetas para probar pagos exitosos.

| Número | Marca | Descripción |
|--------|-------|-------------|
| `4242424242424242` | Visa | Aprueba inmediatamente |
| `5555555555554444` | Mastercard | Aprueba inmediatamente |
| `378282246310005` | American Express | Aprueba inmediatamente |
| `6011111111111117` | Discover | Aprueba inmediatamente |
| `3056930009020004` | Diners Club | Aprueba inmediatamente |
| `3566002020360505` | JCB | Aprueba inmediatamente |
| `6200000000000005` | UnionPay | Aprueba inmediatamente |

**Para todas las tarjetas de prueba:**
- Fecha de expiración: Cualquier fecha futura (ej: `12/25`)
- CVC: Cualquier 3 dígitos (ej: `123`)
- ZIP/Código Postal: Cualquiera (ej: `12345`)

---

### 5.2 Tarjetas que Requieren 3D Secure

| Número | Comportamiento |
|--------|----------------|
| `4000002500003155` | Requiere autenticación en todas las transacciones |
| `4000002760003184` | Requiere autenticación, aprueba después de completarla |
| `4000008260003178` | Requiere autenticación, **rechaza después** de completarla |
| `4000000000003220` | 3D Secure 2 - autenticación requerida |
| `4000000000003097` | 3D Secure 2 - autenticación puede requerirse |
| `4000000000003063` | 3D Secure 2 - autenticación no soportada |

---

### 5.3 Tarjetas que Rechazan el Pago

| Número | Código de Error | Mensaje Sugerido para Usuario |
|--------|-----------------|-------------------------------|
| `4000000000000002` | `card_declined` | "Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta." |
| `4000000000009995` | `insufficient_funds` | "Tu tarjeta no tiene fondos suficientes." |
| `4000000000009987` | `lost_card` | "Esta tarjeta fue reportada como perdida. Contacta a tu banco." |
| `4000000000009979` | `stolen_card` | "Esta tarjeta fue reportada como robada. Contacta a tu banco." |
| `4000000000000069` | `expired_card` | "Tu tarjeta ha expirado. Por favor usa otra tarjeta." |
| `4000000000000127` | `incorrect_cvc` | "El código de seguridad (CVC) es incorrecto." |
| `4000000000000119` | `processing_error` | "Hubo un error procesando tu tarjeta. Intenta de nuevo." |
| `4100000000000019` | `fraudulent` | "El pago fue bloqueado por seguridad. Contacta a tu banco." |
| `4000000000000101` | `incorrect_number` | "El número de tarjeta es incorrecto." |
| `4000000000000341` | `attach_failure` | "No se pudo vincular la tarjeta. Intenta de nuevo." |

---

### 5.4 Casos Especiales

| Número | Comportamiento |
|--------|----------------|
| `4000000000000077` | Aprueba el pago pero se disputa después |
| `4000000000005126` | Aprueba pero se marca como posible fraude (early fraud warning) |
| `4000003800000446` | Aprueba con verificación de dirección fallida (AVS) |

---

## 6. Ejemplos de Código Completos

### 6.1 Formulario de Pago con Stripe Elements

#### HTML

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Formulario de Pago</title>
  <script src="https://js.stripe.com/v3/"></script>
  <style>
    .form-pago {
      max-width: 400px;
      margin: 40px auto;
      padding: 20px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
    }

    input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 16px;
      box-sizing: border-box;
    }

    #card-element {
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: white;
    }

    #card-errors {
      color: #dc3545;
      margin-top: 8px;
      font-size: 14px;
    }

    .btn-pagar {
      width: 100%;
      padding: 14px;
      background: #5469d4;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
      margin-top: 16px;
    }

    .btn-pagar:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .btn-pagar:hover:not(:disabled) {
      background: #4356b4;
    }

    .mensaje {
      padding: 12px;
      border-radius: 4px;
      margin-top: 16px;
      display: none;
    }

    .mensaje.exito {
      background: #d4edda;
      color: #155724;
      display: block;
    }

    .mensaje.error {
      background: #f8d7da;
      color: #721c24;
      display: block;
    }

    .spinner {
      display: none;
      margin-left: 8px;
    }

    .cargando .spinner {
      display: inline-block;
    }
  </style>
</head>
<body>
  <form id="payment-form" class="form-pago">
    <h2>Pagar Sesión de Terapia</h2>
    <p>Total: <strong>$435.00 MXN</strong></p>

    <div class="form-group">
      <label for="email">Correo electrónico</label>
      <input type="email" id="email" required placeholder="tu@email.com">
    </div>

    <div class="form-group">
      <label for="name">Nombre completo</label>
      <input type="text" id="name" required placeholder="Juan Pérez">
    </div>

    <div class="form-group">
      <label for="card-element">Datos de tarjeta</label>
      <div id="card-element"></div>
      <div id="card-errors" role="alert"></div>
    </div>

    <button type="submit" id="submit-button" class="btn-pagar">
      <span id="button-text">Pagar $435.00 MXN</span>
      <span class="spinner">⏳</span>
    </button>

    <div id="mensaje" class="mensaje"></div>
  </form>

  <script src="pago.js"></script>
</body>
</html>
```

#### JavaScript (pago.js)

```javascript
// Configuración
const API_BASE_URL = 'http://localhost:3000';
const STRIPE_PUBLIC_KEY = 'pk_test_TU_CLAVE_PUBLICA'; // Reemplaza con tu clave

// Inicializar Stripe
const stripe = Stripe(STRIPE_PUBLIC_KEY);
const elements = stripe.elements({
  locale: 'es' // Español
});

// Crear elemento de tarjeta
const cardElement = elements.create('card', {
  style: {
    base: {
      fontSize: '16px',
      color: '#32325d',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      '::placeholder': {
        color: '#aab7c4'
      }
    },
    invalid: {
      color: '#dc3545',
      iconColor: '#dc3545'
    }
  },
  hidePostalCode: true
});

// Montar el elemento en el DOM
cardElement.mount('#card-element');

// Manejar errores de validación en tiempo real
cardElement.on('change', function(event) {
  const displayError = document.getElementById('card-errors');
  if (event.error) {
    displayError.textContent = traducirErrorStripe(event.error.message);
  } else {
    displayError.textContent = '';
  }
});

// Manejar envío del formulario
const form = document.getElementById('payment-form');
form.addEventListener('submit', handleSubmit);

async function handleSubmit(event) {
  event.preventDefault();

  const submitButton = document.getElementById('submit-button');
  const buttonText = document.getElementById('button-text');
  const mensaje = document.getElementById('mensaje');

  // Deshabilitar botón y mostrar loading
  submitButton.disabled = true;
  submitButton.classList.add('cargando');
  buttonText.textContent = 'Procesando...';
  mensaje.className = 'mensaje';

  try {
    const email = document.getElementById('email').value;
    const name = document.getElementById('name').value;

    // Paso 1: Crear cliente
    const clienteResponse = await fetch(`${API_BASE_URL}/api/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name })
    });
    const clienteData = await clienteResponse.json();

    if (!clienteData.success) {
      throw new Error(clienteData.error?.message || 'Error al crear cliente');
    }

    const customerId = clienteData.customer.id;

    // Paso 2: Crear PaymentMethod con Stripe.js
    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
      billing_details: {
        name: name,
        email: email
      }
    });

    if (stripeError) {
      throw new Error(traducirErrorStripe(stripeError.message));
    }

    // Paso 3: Vincular método de pago al cliente (en el backend)
    // Nota: En esta implementación, el backend maneja esto internamente

    // Paso 4: Procesar el pago
    const pagoResponse = await fetch(`${API_BASE_URL}/api/payments/card`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: customerId,
        paymentMethodId: paymentMethod.id,
        currency: 'mxn'
      })
    });
    const pagoData = await pagoResponse.json();

    // Manejar resultado
    if (pagoData.success && pagoData.payment.status === 'succeeded') {
      // Pago exitoso
      mostrarMensaje('exito', '¡Pago procesado exitosamente! ID: ' + pagoData.payment.id);
      form.reset();
      cardElement.clear();
    } else if (pagoData.requiresAction) {
      // Requiere 3D Secure
      await manejar3DSecure(pagoData);
    } else {
      // Pago rechazado
      const mensajeError = traducirError(
        pagoData.error?.code,
        pagoData.error?.declineCode
      );
      throw new Error(mensajeError);
    }

  } catch (error) {
    mostrarMensaje('error', error.message);
  } finally {
    // Restaurar botón
    submitButton.disabled = false;
    submitButton.classList.remove('cargando');
    buttonText.textContent = 'Pagar $435.00 MXN';
  }
}

async function manejar3DSecure(pagoData) {
  const mensaje = document.getElementById('mensaje');
  mostrarMensaje('info', 'Autenticación requerida. Por favor completa la verificación...');

  const { error, paymentIntent } = await stripe.handleCardAction(
    pagoData.payment.clientSecret
  );

  if (error) {
    throw new Error('La autenticación fue cancelada o falló. Por favor intenta de nuevo.');
  }

  // Confirmar el pago en el backend
  const confirmResponse = await fetch(`${API_BASE_URL}/api/payments/card/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paymentIntentId: paymentIntent.id
    })
  });
  const confirmData = await confirmResponse.json();

  if (confirmData.success && confirmData.payment.status === 'succeeded') {
    mostrarMensaje('exito', '¡Pago procesado exitosamente! ID: ' + confirmData.payment.id);
    document.getElementById('payment-form').reset();
    cardElement.clear();
  } else {
    throw new Error('El pago no pudo ser completado después de la autenticación.');
  }
}

function mostrarMensaje(tipo, texto) {
  const mensaje = document.getElementById('mensaje');
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

function traducirError(code, declineCode) {
  const mensajes = {
    'card_declined': 'Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta.',
    'insufficient_funds': 'Tu tarjeta no tiene fondos suficientes.',
    'lost_card': 'Esta tarjeta fue reportada como perdida. Contacta a tu banco.',
    'stolen_card': 'Esta tarjeta fue reportada como robada. Contacta a tu banco.',
    'expired_card': 'Tu tarjeta ha expirado. Por favor usa otra tarjeta.',
    'incorrect_cvc': 'El código de seguridad (CVC) es incorrecto.',
    'incorrect_number': 'El número de tarjeta es incorrecto.',
    'processing_error': 'Hubo un error procesando tu tarjeta. Intenta de nuevo.',
    'fraudulent': 'El pago fue bloqueado por seguridad. Contacta a tu banco.',
    'attach_failure': 'No se pudo vincular la tarjeta. Intenta de nuevo.'
  };

  const errorKey = declineCode || code;
  return mensajes[errorKey] || 'Ocurrió un error con tu pago. Por favor intenta de nuevo.';
}

function traducirErrorStripe(message) {
  // Traducir mensajes comunes de Stripe
  const traducciones = {
    'Your card number is incomplete.': 'El número de tarjeta está incompleto.',
    'Your card number is invalid.': 'El número de tarjeta es inválido.',
    "Your card's expiration date is incomplete.": 'La fecha de expiración está incompleta.',
    "Your card's expiration year is in the past.": 'El año de expiración ya pasó.',
    "Your card's security code is incomplete.": 'El código de seguridad está incompleto.',
    "Your card's security code is invalid.": 'El código de seguridad es inválido.'
  };

  return traducciones[message] || message;
}
```

---

### 6.2 Manejo Completo de 3D Secure

```javascript
/**
 * Clase para manejar pagos con soporte completo de 3D Secure
 */
class PagoHandler {
  constructor(stripePublicKey, apiBaseUrl) {
    this.stripe = Stripe(stripePublicKey);
    this.apiBaseUrl = apiBaseUrl;
  }

  /**
   * Procesa un pago completo con manejo de 3D Secure
   * @param {Object} params - Parámetros del pago
   * @returns {Promise<Object>} - Resultado del pago
   */
  async procesarPago({ customerId, paymentMethodId, currency = 'mxn' }) {
    try {
      // Intentar procesar el pago
      const response = await fetch(`${this.apiBaseUrl}/api/payments/card`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          paymentMethodId,
          currency
        })
      });

      const resultado = await response.json();

      // Caso 1: Pago exitoso directo
      if (resultado.success && resultado.payment.status === 'succeeded') {
        return {
          exito: true,
          tipo: 'directo',
          transaccionId: resultado.payment.id,
          mensaje: '¡Pago procesado exitosamente!'
        };
      }

      // Caso 2: Requiere 3D Secure
      if (resultado.requiresAction) {
        return await this.manejar3DSecure(resultado.payment.clientSecret);
      }

      // Caso 3: Pago rechazado
      if (!resultado.success) {
        return {
          exito: false,
          tipo: 'rechazado',
          codigo: resultado.error.code,
          declineCode: resultado.error.declineCode,
          mensaje: this.traducirError(resultado.error.code, resultado.error.declineCode)
        };
      }

      // Caso 4: Estado desconocido
      return {
        exito: false,
        tipo: 'desconocido',
        mensaje: 'El pago quedó en un estado inesperado. Contacta a soporte.'
      };

    } catch (error) {
      return {
        exito: false,
        tipo: 'error_red',
        mensaje: 'Error de conexión. Verifica tu internet e intenta de nuevo.'
      };
    }
  }

  /**
   * Maneja el flujo de 3D Secure
   * @param {string} clientSecret - Client secret del PaymentIntent
   * @returns {Promise<Object>} - Resultado del proceso 3DS
   */
  async manejar3DSecure(clientSecret) {
    try {
      // Mostrar modal de 3D Secure
      const { error, paymentIntent } = await this.stripe.handleCardAction(clientSecret);

      if (error) {
        // Usuario canceló o falló la autenticación
        return {
          exito: false,
          tipo: '3ds_cancelado',
          mensaje: 'La autenticación fue cancelada. Por favor intenta de nuevo.'
        };
      }

      // Verificar estado después de 3DS
      if (paymentIntent.status === 'requires_confirmation') {
        // Confirmar en el backend
        return await this.confirmarPago(paymentIntent.id);
      }

      if (paymentIntent.status === 'succeeded') {
        return {
          exito: true,
          tipo: '3ds_exitoso',
          transaccionId: paymentIntent.id,
          mensaje: '¡Pago procesado exitosamente!'
        };
      }

      // 3DS completado pero pago falló
      return {
        exito: false,
        tipo: '3ds_fallido',
        mensaje: 'La autenticación fue exitosa pero el pago fue rechazado.'
      };

    } catch (error) {
      return {
        exito: false,
        tipo: 'error_3ds',
        mensaje: 'Error durante la autenticación. Intenta de nuevo.'
      };
    }
  }

  /**
   * Confirma un pago después de 3D Secure
   * @param {string} paymentIntentId - ID del PaymentIntent
   * @returns {Promise<Object>} - Resultado de la confirmación
   */
  async confirmarPago(paymentIntentId) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/payments/card/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId })
      });

      const resultado = await response.json();

      if (resultado.success && resultado.payment.status === 'succeeded') {
        return {
          exito: true,
          tipo: 'confirmado',
          transaccionId: resultado.payment.id,
          mensaje: '¡Pago procesado exitosamente!'
        };
      }

      return {
        exito: false,
        tipo: 'confirmacion_fallida',
        mensaje: 'No se pudo completar el pago. Intenta con otra tarjeta.'
      };

    } catch (error) {
      return {
        exito: false,
        tipo: 'error_confirmacion',
        mensaje: 'Error al confirmar el pago. Verifica el estado en tu banco.'
      };
    }
  }

  /**
   * Traduce códigos de error a mensajes amigables en español
   */
  traducirError(code, declineCode) {
    const mensajes = {
      'card_declined': 'Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta.',
      'insufficient_funds': 'Tu tarjeta no tiene fondos suficientes.',
      'lost_card': 'Esta tarjeta fue reportada como perdida. Contacta a tu banco.',
      'stolen_card': 'Esta tarjeta fue reportada como robada. Contacta a tu banco.',
      'expired_card': 'Tu tarjeta ha expirado. Por favor usa otra tarjeta.',
      'incorrect_cvc': 'El código de seguridad (CVC) es incorrecto.',
      'incorrect_number': 'El número de tarjeta es incorrecto.',
      'processing_error': 'Hubo un error procesando tu tarjeta. Intenta de nuevo.',
      'fraudulent': 'El pago fue bloqueado por seguridad. Contacta a tu banco.',
      'attach_failure': 'No se pudo vincular la tarjeta. Intenta de nuevo.'
    };

    const errorKey = declineCode || code;
    return mensajes[errorKey] || 'Ocurrió un error con tu pago. Por favor intenta de nuevo.';
  }
}

// Uso:
const pagoHandler = new PagoHandler('pk_test_xxx', 'http://localhost:3000');

const resultado = await pagoHandler.procesarPago({
  customerId: 'cus_xxx',
  paymentMethodId: 'pm_xxx',
  currency: 'mxn'
});

if (resultado.exito) {
  console.log('Pago exitoso:', resultado.transaccionId);
} else {
  console.error('Error:', resultado.mensaje);
}
```

---

### 6.3 Componente de Mensaje de Error

```javascript
/**
 * Componente para mostrar errores de pago al usuario
 */
class MensajeErrorPago {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.errores = {
      'card_declined': {
        titulo: 'Tarjeta Rechazada',
        mensaje: 'Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta.',
        icono: '❌',
        accion: 'Usa una tarjeta diferente'
      },
      'insufficient_funds': {
        titulo: 'Fondos Insuficientes',
        mensaje: 'Tu tarjeta no tiene fondos suficientes para completar esta compra.',
        icono: '💳',
        accion: 'Verifica tu saldo o usa otra tarjeta'
      },
      'lost_card': {
        titulo: 'Tarjeta Reportada',
        mensaje: 'Esta tarjeta fue reportada como perdida.',
        icono: '🔒',
        accion: 'Contacta a tu banco'
      },
      'stolen_card': {
        titulo: 'Tarjeta Bloqueada',
        mensaje: 'Esta tarjeta fue reportada como robada.',
        icono: '🔒',
        accion: 'Contacta a tu banco inmediatamente'
      },
      'expired_card': {
        titulo: 'Tarjeta Expirada',
        mensaje: 'Tu tarjeta ha expirado y ya no es válida.',
        icono: '📅',
        accion: 'Usa una tarjeta vigente'
      },
      'incorrect_cvc': {
        titulo: 'CVC Incorrecto',
        mensaje: 'El código de seguridad (CVC) que ingresaste es incorrecto.',
        icono: '🔢',
        accion: 'Verifica los 3 dígitos en el reverso de tu tarjeta'
      },
      'incorrect_number': {
        titulo: 'Número Incorrecto',
        mensaje: 'El número de tarjeta que ingresaste no es válido.',
        icono: '🔢',
        accion: 'Verifica el número de tu tarjeta'
      },
      'processing_error': {
        titulo: 'Error de Procesamiento',
        mensaje: 'Hubo un error temporal al procesar tu tarjeta.',
        icono: '⚙️',
        accion: 'Espera un momento e intenta de nuevo'
      },
      'fraudulent': {
        titulo: 'Pago Bloqueado',
        mensaje: 'El pago fue bloqueado por motivos de seguridad.',
        icono: '🛡️',
        accion: 'Contacta a tu banco para más información'
      },
      'default': {
        titulo: 'Error de Pago',
        mensaje: 'Ocurrió un error al procesar tu pago.',
        icono: '⚠️',
        accion: 'Por favor intenta de nuevo'
      }
    };
  }

  mostrar(codigo, declineCode = null) {
    const errorKey = declineCode || codigo || 'default';
    const errorInfo = this.errores[errorKey] || this.errores['default'];

    this.container.innerHTML = `
      <div class="error-pago" role="alert">
        <div class="error-icono">${errorInfo.icono}</div>
        <div class="error-contenido">
          <h4 class="error-titulo">${errorInfo.titulo}</h4>
          <p class="error-mensaje">${errorInfo.mensaje}</p>
          <p class="error-accion">
            <strong>¿Qué hacer?</strong> ${errorInfo.accion}
          </p>
        </div>
        <button class="error-cerrar" onclick="this.parentElement.remove()">×</button>
      </div>
    `;

    this.container.style.display = 'block';

    // Auto-hide después de 10 segundos
    setTimeout(() => {
      this.ocultar();
    }, 10000);
  }

  ocultar() {
    this.container.style.display = 'none';
    this.container.innerHTML = '';
  }
}

// Estilos sugeridos (agregar en CSS)
const estilosError = `
.error-pago {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: #fee2e2;
  border: 1px solid #fca5a5;
  border-radius: 8px;
  position: relative;
}

.error-icono {
  font-size: 32px;
  flex-shrink: 0;
}

.error-contenido {
  flex: 1;
}

.error-titulo {
  margin: 0 0 8px 0;
  color: #991b1b;
  font-size: 16px;
}

.error-mensaje {
  margin: 0 0 8px 0;
  color: #7f1d1d;
  font-size: 14px;
}

.error-accion {
  margin: 0;
  color: #991b1b;
  font-size: 13px;
}

.error-cerrar {
  position: absolute;
  top: 8px;
  right: 8px;
  background: none;
  border: none;
  font-size: 24px;
  color: #991b1b;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.error-cerrar:hover {
  color: #7f1d1d;
}
`;

// Uso:
const mensajeError = new MensajeErrorPago('container-errores');
mensajeError.mostrar('insufficient_funds');
```

---

## 7. Escenarios de Prueba

### 7.1 Checklist de Pruebas Requeridas

Antes de considerar la integración completa, verifica que todos estos escenarios funcionan correctamente:

- [ ] **Pago exitoso con Visa** (4242424242424242)
- [ ] **Pago exitoso con Mastercard** (5555555555554444)
- [ ] **Pago con 3D Secure exitoso** (4000002760003184)
- [ ] **Pago con 3D Secure fallido** (4000008260003178)
- [ ] **Tarjeta rechazada - fondos insuficientes** (4000000000009995)
- [ ] **Tarjeta rechazada - tarjeta expirada** (4000000000000069)
- [ ] **Tarjeta rechazada - CVC incorrecto** (4000000000000127)
- [ ] **Transferencia bancaria - crear instrucciones**
- [ ] **Transferencia bancaria - simular éxito**

---

### 7.2 Guía Paso a Paso para Cada Escenario

#### Escenario 1: Pago Exitoso con Visa

**Pasos:**
1. Crear un cliente con email y nombre
2. Agregar método de pago con tarjeta `4242424242424242`
3. Procesar pago

**Datos de prueba:**
```javascript
const datosTest = {
  email: 'test@ejemplo.com',
  nombre: 'Usuario Prueba',
  tarjeta: {
    number: '4242424242424242',
    exp_month: 12,
    exp_year: 2025,
    cvc: '123'
  }
};
```

**Respuesta esperada:**
```json
{
  "success": true,
  "payment": {
    "status": "succeeded",
    "amount": 43500
  }
}
```

**Verificación:**
- El estado debe ser `succeeded`
- El monto debe ser `43500` (centavos)

---

#### Escenario 2: Pago con 3D Secure Exitoso

**Pasos:**
1. Crear cliente
2. Usar tarjeta `4000002760003184`
3. Procesar pago
4. Detectar `requiresAction: true`
5. Llamar `stripe.handleCardAction()`
6. Completar autenticación en el modal
7. Confirmar pago

**Respuesta al procesar:**
```json
{
  "success": true,
  "requiresAction": true,
  "payment": {
    "status": "requires_action",
    "clientSecret": "pi_xxx_secret_xxx"
  }
}
```

**Respuesta después de confirmar:**
```json
{
  "success": true,
  "payment": {
    "status": "succeeded"
  }
}
```

---

#### Escenario 3: Tarjeta Rechazada por Fondos

**Pasos:**
1. Crear cliente
2. Usar tarjeta `4000000000009995`
3. Procesar pago

**Respuesta esperada:**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "insufficient_funds"
  }
}
```

**Verificación:**
- `success` debe ser `false`
- Mostrar mensaje: "Tu tarjeta no tiene fondos suficientes."

---

#### Escenario 4: Transferencia Bancaria

**Pasos:**
1. Crear cliente
2. Crear pago por transferencia
3. Verificar que se reciben instrucciones (CLABE, referencia)
4. Simular transferencia exitosa
5. Verificar estado `succeeded`

**Respuesta al crear:**
```json
{
  "success": true,
  "payment": {
    "status": "requires_action",
    "nextAction": {
      "bankTransferInstructions": {
        "clabe": "646180111812345678",
        "reference": "STRIPE-PI-XXXXX"
      }
    }
  }
}
```

---

## 8. Solución de Problemas Comunes

### Error: "No such customer"

**Causa:** El ID de cliente no existe en Stripe.

**Solución:**
```javascript
// Verificar que el cliente existe antes de usarlo
try {
  const response = await fetch(`${API_BASE_URL}/api/customers/${customerId}`);
  const data = await response.json();

  if (!data.success) {
    // Cliente no existe, crear uno nuevo
    const nuevoCliente = await crearCliente(email, nombre);
    customerId = nuevoCliente.id;
  }
} catch (error) {
  console.error('Error verificando cliente:', error);
}
```

---

### Error: "Invalid API Key"

**Causa:** La clave API de Stripe es incorrecta o no está configurada.

**Solución:**
1. Verifica que el backend tenga la variable `STRIPE_SECRET_KEY` configurada
2. Asegúrate de usar claves de **modo prueba** (`sk_test_...`)
3. Reinicia el servidor después de cambiar la variable

```bash
# Verificar configuración
echo $STRIPE_SECRET_KEY
```

---

### Error: "Payment method not attached"

**Causa:** El método de pago no está vinculado al cliente.

**Solución:**
```javascript
// Asegurarse de vincular el método de pago antes de cobrar
const attachResponse = await fetch(
  `${API_BASE_URL}/api/customers/${customerId}/payment-methods`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'card',
      card: cardData
    })
  }
);
```

---

### La autenticación 3D Secure no aparece

**Causas posibles:**
1. Stripe.js no está cargado correctamente
2. El `clientSecret` es incorrecto
3. Bloqueador de popups activo

**Solución:**
```javascript
// Verificar que Stripe está cargado
if (typeof Stripe === 'undefined') {
  console.error('Stripe.js no está cargado');
  return;
}

// Verificar que el clientSecret tiene el formato correcto
if (!clientSecret || !clientSecret.includes('_secret_')) {
  console.error('clientSecret inválido:', clientSecret);
  return;
}

// Manejar errores de handleCardAction
const { error, paymentIntent } = await stripe.handleCardAction(clientSecret);
if (error) {
  console.error('Error 3DS:', error.message);
}
```

---

### El pago queda en estado "processing"

**Causa:** El pago está siendo procesado por Stripe (puede tardar unos segundos).

**Solución:**
```javascript
// Implementar polling para verificar estado
async function esperarPago(paymentIntentId, maxIntentos = 10) {
  for (let i = 0; i < maxIntentos; i++) {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const estado = await verificarEstadoPago(paymentIntentId);

    if (estado === 'succeeded') {
      return { exito: true };
    }
    if (estado === 'requires_payment_method') {
      return { exito: false, mensaje: 'El pago fue rechazado' };
    }
  }

  return { exito: false, mensaje: 'Tiempo de espera agotado' };
}
```

---

### CORS Errors

**Causa:** El backend no tiene CORS configurado correctamente.

**Solución en el backend:**
```javascript
// Agregar middleware CORS
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:5173'], // URLs del frontend
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
```

**Verificar en el frontend:**
```javascript
// Verificar que las peticiones incluyen Content-Type
fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'  // Importante
  },
  body: JSON.stringify(data)
});
```

---

## 9. Preguntas Frecuentes (FAQ)

### ¿Puedo usar estas tarjetas en producción?

**No.** Las tarjetas de prueba solo funcionan en modo de prueba de Stripe. Si intentas usarlas en modo producción, recibirás un error. Stripe detecta automáticamente el entorno basándose en tu API key (`pk_test_` vs `pk_live_`).

---

### ¿Cómo paso de modo prueba a producción?

1. **Activa tu cuenta de Stripe** completando la verificación de negocio
2. **Obtén las claves de producción** desde el Dashboard de Stripe (Developers → API keys)
3. **Cambia las claves** en tu backend:
   - `STRIPE_SECRET_KEY` → usa `sk_live_...`
4. **Cambia la clave pública** en tu frontend:
   - `Stripe('pk_live_...')`
5. **Verifica** que el toggle en el Dashboard de Stripe está en modo "Live"

> ⚠️ **Importante:** Prueba exhaustivamente en modo prueba antes de ir a producción.

---

### ¿Qué pasa si el usuario cierra la ventana de 3D Secure?

Si el usuario cierra la ventana de 3D Secure sin completar la autenticación:

1. `stripe.handleCardAction()` retornará un error
2. El PaymentIntent quedará en estado `requires_action`
3. Puedes intentar cobrar de nuevo con el mismo PaymentIntent

```javascript
const { error } = await stripe.handleCardAction(clientSecret);

if (error) {
  if (error.code === 'payment_intent_authentication_failure') {
    mostrarMensaje('Cancelaste la autenticación. ¿Deseas intentar de nuevo?');
    // Permitir reintentar
  }
}
```

---

### ¿Cómo manejo pagos recurrentes?

Para pagos recurrentes (suscripciones), necesitas:

1. **Guardar el método de pago** usando un SetupIntent
2. **Crear una suscripción** en Stripe (requiere endpoints adicionales en el backend)
3. **Manejar webhooks** para renovaciones y fallos

Ejemplo básico para guardar tarjeta para futuros pagos:

```javascript
// 1. Crear SetupIntent
const setupResponse = await fetch(
  `${API_BASE_URL}/api/payment-methods/create-setup-intent`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerId })
  }
);
const { setupIntent } = await setupResponse.json();

// 2. Confirmar con Stripe.js
const { error, setupIntent: confirmedSetup } = await stripe.confirmCardSetup(
  setupIntent.client_secret,
  {
    payment_method: {
      card: cardElement,
      billing_details: { name: 'Usuario' }
    }
  }
);

// 3. El método de pago ahora está guardado y vinculado al cliente
```

---

### ¿Cómo guardo la tarjeta para futuros pagos?

Usa el flujo de SetupIntent:

```javascript
// Paso 1: Crear SetupIntent en el backend
const response = await fetch(`${API_BASE_URL}/api/payment-methods/create-setup-intent`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ customerId })
});
const { setupIntent } = await response.json();

// Paso 2: Confirmar con la tarjeta del usuario
const { error, setupIntent: result } = await stripe.confirmCardSetup(
  setupIntent.client_secret,
  {
    payment_method: {
      card: cardElement,
      billing_details: {
        name: nombreUsuario,
        email: emailUsuario
      }
    }
  }
);

if (result.status === 'succeeded') {
  // La tarjeta está guardada
  // result.payment_method contiene el ID del método de pago
  console.log('Tarjeta guardada:', result.payment_method);
}
```

Para cobrar después con la tarjeta guardada:

```javascript
const response = await fetch(`${API_BASE_URL}/api/payments/card`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerId: 'cus_xxx',
    paymentMethodId: 'pm_xxx', // ID del método guardado
    currency: 'mxn'
  })
});
```

---

## 10. Glosario de Términos

### PaymentIntent

Un **PaymentIntent** representa la intención de cobrar a un cliente. Es el objeto principal para procesar pagos en Stripe. Contiene información sobre:
- Monto a cobrar
- Moneda
- Estado del pago
- Método de pago utilizado

**Estados comunes:**
- `requires_payment_method`: Necesita método de pago
- `requires_action`: Requiere acción (3D Secure)
- `processing`: Procesándose
- `succeeded`: Pago exitoso
- `canceled`: Cancelado

---

### PaymentMethod

Un **PaymentMethod** representa los detalles de un método de pago específico (tarjeta, transferencia, etc.). Contiene:
- Tipo (card, bank_transfer, etc.)
- Últimos 4 dígitos (para tarjetas)
- Fecha de expiración
- Marca (Visa, Mastercard, etc.)

---

### SetupIntent

Un **SetupIntent** se usa para guardar un método de pago sin cobrar inmediatamente. Es útil para:
- Guardar tarjetas para futuros pagos
- Configurar suscripciones
- Verificar tarjetas sin cobrar

---

### Customer

Un **Customer** en Stripe representa a un cliente/usuario. Puede tener:
- Múltiples métodos de pago
- Historial de pagos
- Suscripciones
- Metadatos personalizados

---

### 3D Secure / SCA

**3D Secure** (3DS) es un protocolo de autenticación que agrega seguridad a los pagos en línea. El banco del tarjetahabiente puede solicitar verificación adicional.

**SCA** (Strong Customer Authentication) es un requisito regulatorio europeo (PSD2) que obliga a usar autenticación de dos factores en pagos.

Versiones:
- **3DS 1.0**: Redirecciona a página del banco (experiencia más intrusiva)
- **3DS 2.0**: Modal integrado, mejor experiencia de usuario

---

### Decline Codes (Códigos de Rechazo)

Los **decline codes** son códigos que indican por qué un pago fue rechazado. Los más comunes:

| Código | Significado |
|--------|-------------|
| `insufficient_funds` | Sin fondos suficientes |
| `lost_card` | Tarjeta reportada perdida |
| `stolen_card` | Tarjeta reportada robada |
| `expired_card` | Tarjeta expirada |
| `incorrect_cvc` | CVC incorrecto |
| `processing_error` | Error de procesamiento |
| `fraudulent` | Posible fraude |

---

## Recursos Adicionales

- [Documentación oficial de Stripe](https://stripe.com/docs)
- [Stripe.js Reference](https://stripe.com/docs/js)
- [Tarjetas de prueba de Stripe](https://stripe.com/docs/testing)
- [Manejo de errores en Stripe](https://stripe.com/docs/error-handling)

---

*Esta guía fue creada para el proyecto Stripe Backend Demo. Para soporte adicional, consulta la documentación del proyecto o contacta al equipo de desarrollo.*
