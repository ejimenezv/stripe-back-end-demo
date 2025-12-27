# Prompt 16: Frontend Integration Guide (Spanish)

## Objective
Create a comprehensive integration guide in Spanish for frontend developers to integrate payments and test all scenarios.

## Prompt

```
Create a comprehensive frontend integration guide IN SPANISH for the Stripe backend demo.

Read the SPECIFICATIONS.md file for all endpoint and test card details.

Create docs/GUIA_INTEGRACION_FRONTEND.md with the following sections:

1. INTRODUCCIÓN
   - Descripción del proyecto y su propósito
   - Arquitectura general (Frontend <-> Backend Demo <-> Stripe API)
   - Flujo general de pagos
   - Requisitos previos (Stripe.js en el frontend)

2. CONFIGURACIÓN INICIAL
   - Cómo obtener la clave pública de Stripe (publishable key)
   - Instalación de Stripe.js en el frontend
   - Configuración del cliente Stripe en JavaScript
   - URLs del backend demo (localhost:3000)

3. ENDPOINTS DISPONIBLES
   - Lista completa de todos los endpoints con descripción en español
   - Ejemplos de request/response para cada uno
   - Códigos de error posibles

4. FLUJOS DE INTEGRACIÓN

   4.1 FLUJO DE PAGO CON TARJETA (Exitoso)
   - Paso 1: Crear cliente (POST /api/customers)
   - Paso 2: Crear método de pago (dos opciones):
     a) Opción para desarrollo: enviar datos de tarjeta al backend
     b) Opción recomendada: usar Stripe Elements + SetupIntent
   - Paso 3: Procesar pago (POST /api/payments/card)
   - Paso 4: Mostrar confirmación al usuario
   - Incluir código de ejemplo en JavaScript

   4.2 FLUJO DE PAGO CON 3D SECURE
   - Explicación de qué es 3D Secure y cuándo se requiere
   - Paso 1: Crear cliente y método de pago
   - Paso 2: Procesar pago y detectar requires_action
   - Paso 3: Manejar 3D Secure con stripe.handleCardAction()
   - Paso 4: Confirmar pago (POST /api/payments/card/confirm)
   - Paso 5: Mostrar resultado final
   - Incluir código de ejemplo completo en JavaScript

   4.3 FLUJO DE PAGO RECHAZADO
   - Tipos de rechazos y sus códigos
   - Cómo detectar y mostrar errores al usuario
   - Mensajes de error sugeridos en español para cada tipo
   - Manejo de reintentos

   4.4 FLUJO DE TRANSFERENCIA BANCARIA
   - Crear pago por transferencia
   - Mostrar instrucciones de pago al usuario (CLABE, referencia, etc.)
   - Simular transferencia exitosa (solo para pruebas)
   - Verificar estado del pago

5. TARJETAS DE PRUEBA DE STRIPE (COMPLETO)

   5.1 Tarjetas que Aprueban el Pago
   | Número | Marca | Descripción |
   |--------|-------|-------------|
   | 4242424242424242 | Visa | Aprueba inmediatamente |
   | 5555555555554444 | Mastercard | Aprueba inmediatamente |
   | 378282246310005 | American Express | Aprueba inmediatamente |
   | 6011111111111117 | Discover | Aprueba inmediatamente |
   | 3056930009020004 | Diners Club | Aprueba inmediatamente |
   | 3566002020360505 | JCB | Aprueba inmediatamente |
   | 6200000000000005 | UnionPay | Aprueba inmediatamente |

   5.2 Tarjetas que Requieren 3D Secure
   | Número | Comportamiento |
   |--------|----------------|
   | 4000002500003155 | Requiere autenticación en todas las transacciones |
   | 4000002760003184 | Requiere autenticación, aprueba después |
   | 4000008260003178 | Requiere autenticación, rechaza después |
   | 4000000000003220 | 3D Secure 2 - autenticación requerida |
   | 4000000000003097 | 3D Secure 2 - autenticación puede requerirse |
   | 4000000000003063 | 3D Secure 2 - autenticación no soportada |

   5.3 Tarjetas que Rechazan el Pago
   | Número | Código de Error | Mensaje Sugerido para Usuario |
   |--------|-----------------|-------------------------------|
   | 4000000000000002 | card_declined | "Tu tarjeta fue rechazada. Por favor intenta con otra tarjeta." |
   | 4000000000009995 | insufficient_funds | "Tu tarjeta no tiene fondos suficientes." |
   | 4000000000009987 | lost_card | "Esta tarjeta fue reportada como perdida. Contacta a tu banco." |
   | 4000000000009979 | stolen_card | "Esta tarjeta fue reportada como robada. Contacta a tu banco." |
   | 4000000000000069 | expired_card | "Tu tarjeta ha expirado. Por favor usa otra tarjeta." |
   | 4000000000000127 | incorrect_cvc | "El código de seguridad (CVC) es incorrecto." |
   | 4000000000000119 | processing_error | "Hubo un error procesando tu tarjeta. Intenta de nuevo." |
   | 4100000000000019 | fraudulent | "El pago fue bloqueado por seguridad. Contacta a tu banco." |
   | 4000000000000101 | incorrect_number | "El número de tarjeta es incorrecto." |
   | 4000000000000341 | attach_failure | "No se pudo vincular la tarjeta. Intenta de nuevo." |

   5.4 Casos Especiales
   | Número | Comportamiento |
   |--------|----------------|
   | 4000000000000077 | Aprueba pero se disputa después |
   | 4000000000005126 | Aprueba pero se marca como posible fraude |
   | 4000003800000446 | Aprueba con verificación de dirección fallida |

6. EJEMPLOS DE CÓDIGO COMPLETOS

   6.1 Ejemplo: Formulario de Pago con Stripe Elements
   - HTML del formulario
   - JavaScript para inicializar Elements
   - Manejo de submit
   - Procesamiento de respuesta

   6.2 Ejemplo: Manejo Completo de 3D Secure
   - Detección de requires_action
   - Llamada a handleCardAction
   - Confirmación del pago
   - Manejo de errores

   6.3 Ejemplo: Mostrar Errores al Usuario
   - Función para traducir códigos de error
   - Componente de mensaje de error
   - Estilos sugeridos

7. ESCENARIOS DE PRUEBA

   7.1 Checklist de Pruebas Requeridas
   - [ ] Pago exitoso con Visa
   - [ ] Pago exitoso con Mastercard
   - [ ] Pago con 3D Secure exitoso
   - [ ] Pago con 3D Secure fallido
   - [ ] Tarjeta rechazada - fondos insuficientes
   - [ ] Tarjeta rechazada - tarjeta expirada
   - [ ] Tarjeta rechazada - CVC incorrecto
   - [ ] Transferencia bancaria - crear
   - [ ] Transferencia bancaria - simular éxito

   7.2 Guía Paso a Paso para Cada Escenario
   - Instrucciones detalladas para probar cada caso
   - Qué respuesta esperar
   - Cómo verificar el resultado

8. SOLUCIÓN DE PROBLEMAS COMUNES

   - Error: "No such customer"
   - Error: "Invalid API Key"
   - Error: "Payment method not attached"
   - La autenticación 3D Secure no aparece
   - El pago queda en estado "processing"
   - CORS errors

9. PREGUNTAS FRECUENTES (FAQ)

   - ¿Puedo usar estas tarjetas en producción?
   - ¿Cómo paso de modo prueba a producción?
   - ¿Qué pasa si el usuario cierra la ventana de 3D Secure?
   - ¿Cómo manejo pagos recurrentes?
   - ¿Cómo guardo la tarjeta para futuros pagos?

10. GLOSARIO DE TÉRMINOS
    - PaymentIntent
    - PaymentMethod
    - SetupIntent
    - Customer
    - 3D Secure / SCA
    - Decline codes

The guide should be comprehensive, beginner-friendly, and include practical code examples that frontend developers can copy and adapt. All text must be in Spanish.
```

## Expected Output
- docs/GUIA_INTEGRACION_FRONTEND.md (comprehensive guide in Spanish)

## Verification
```bash
cat docs/GUIA_INTEGRACION_FRONTEND.md
# Verify the document is complete and in Spanish
```
