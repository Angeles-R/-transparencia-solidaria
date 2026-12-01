# Transparencia Solidaria

**Plataforma de gestión, transparencia y trazabilidad de donaciones comunitarias construida sobre Solana.**

## 1. Descripción

Transparencia Solidaria es una plataforma web para administrar donaciones económicas y en especie, productos, inventarios, beneficiarios y entregas de apoyos comunitarios.

Su objetivo es contribuir a la transparencia y rendición de cuentas de las organizaciones sociales mediante herramientas de gestión, auditoría y registros seleccionados en blockchain.

## 2. Problema y solución

Las organizaciones comunitarias necesitan administrar los recursos recibidos, controlar sus existencias y documentar la entrega de apoyos.

La plataforma integra:
- Administración de donantes y donaciones.
- Control de productos e inventarios.
- Registro de beneficiarios y entregas.
- Usuarios con roles y permisos.
- Auditoría de operaciones.
- Registro de información seleccionada de donaciones en Solana.

## 3. Arquitectura

### Frontend
- React.
- Vite.
- Interfaz web de administración.
- Integración con wallets de Solana.

### Backend
- Node.js.
- Express.
- API REST.
- PostgreSQL.
- Autenticación JWT y control de roles.

### Blockchain
- Solana Devnet.
- Rust.
- Anchor Framework.
- Cuentas PDA para almacenar registros de donaciones.

## 4. Funcionalidades

- **Dashboard:** indicadores y actividad general.
- **Donantes:** administración de donantes.
- **Donaciones:** registro e historial de donaciones económicas y en especie.
- **Productos:** administración de productos y categorías.
- **Inventario:** consulta de existencias y movimientos.
- **Beneficiarios:** administración de beneficiarios.
- **Entregas:** registro de apoyos y salidas de inventario.
- **Usuarios:** administración de cuentas y roles.
- **Auditoría:** trazabilidad de actividades y responsables.
- **Solana:** conexión de wallet y registro de donaciones seleccionadas en Devnet.

## 5. Programa Solana

**Red:** Solana Devnet

**Program ID:**

`9TWFRqedPxuPewgFYayhLyKB4p6xy3zMw4v5yVASkkVk`

**Instrucciones implementadas:**
- `register_donation`: registra una donación en una cuenta PDA.
- `update_donation`: actualiza el registro de una donación.
- `cancel_donation`: cancela un registro de donación.

El programa utiliza cuentas PDA asociadas a la autoridad y al identificador de la donación.

## 6. Evidencia de funcionamiento en Solana Devnet

Se realizó una prueba de registro de donación utilizando una wallet conectada a Solana Devnet.

**Datos de la operación:**
- ID de donación: 4.
- Tipo: económica.
- Monto registrado: $1.00 MXN.
- Monto almacenado en el programa: 100 centavos.
- Estado: Success.
- Confirmación: Finalized.

**Firma:**

`2Lj94QJpwkf3XurH1uKmi9m4ygeeXRuLuZsqcVxp1KLFzJPNAXDanvTSCeavRFJh7CtdzjzxmwX3xyxT2AyWfts1`

[Consultar transacción en Solana Explorer](https://explorer.solana.com/tx/2Lj94QJpwkf3XurH1uKmi9m4ygeeXRuLuZsqcVxp1KLFzJPNAXDanvTSCeavRFJh7CtdzjzxmwX3xyxT2AyWfts1?cluster=devnet)

La transacción ejecutó correctamente `RegisterDonation`, creó la cuenta PDA y registró el identificador, el monto y la referencia de la donación.

**Importante:** esta operación registra información de la donación en blockchain. No representa una transferencia de dinero ni de tokens SPL.

## 7. Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Compilación frontend de producción | Exitosa |
| Pruebas de integración Anchor | 6 aprobadas, 0 fallidas |
| Rechazo de datos inválidos | Aprobado |
| Rechazo de wallet no autorizada | Aprobado |
| Actualización de donación | Aprobada |
| Cancelación de donación | Aprobada |
| Registro de donación en Devnet | Exitoso |
| Firma guardada en PostgreSQL | Confirmada |

Las evidencias de compilación y pruebas se encuentran en la carpeta `evidencias/`.

## 8. Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Base de datos | PostgreSQL |
| Blockchain | Solana |
| Smart contracts | Rust, Anchor |
| Wallet utilizada en pruebas | Solflare |
| Autenticación | JWT |

## 9. Requisitos del entorno

Para ejecutar y desarrollar el proyecto se requiere:
- Node.js y npm.
- PostgreSQL.
- Rust y Cargo.
- Solana CLI.
- Anchor CLI.
- Una wallet compatible con Solana.

La configuración local requiere variables de entorno para el backend y la conexión a la base de datos. Los valores privados deben mantenerse fuera del repositorio.

## 10. Repositorio

[GitHub - Transparencia Solidaria](https://github.com/Angeles-R/-transparencia-solidaria)

## 11. Estado del proyecto

Prototipo funcional desarrollado como proyecto final del **Advanced Bootcamp - Solana Engineering Track**.

**Categoría de entrega:** Sky Blue (libre).
**Red blockchain:** Solana Devnet.

**Objetivo:** contribuir a la transparencia y trazabilidad de los apoyos comunitarios mediante tecnología blockchain.

## 12. Evidencias visuales del proyecto

Las siguientes capturas documentan el funcionamiento de la plataforma y su integración con Solana Devnet.

### Dashboard y conexión de wallet

![Dashboard de Transparencia Solidaria](evidencias/dashboard.png)

### Historial de donaciones

![Historial de donaciones](evidencias/donaciones.png)

### Control de inventario

![Control de inventario](evidencias/inventario.png)

### Registro de entregas

![Registro de entregas](evidencias/entregas.png)

### Transacción confirmada en Solana Devnet

![Transacción de Transparencia Solidaria en Solana Explorer](evidencias/solana-transaccion.png)

### Detalles adicionales de la transacción

Las siguientes capturas muestran información complementaria de la ejecución del programa en Solana Devnet, incluyendo los detalles del programa y sus logs.

![Detalle adicional de la transacción 1](evidencias/solana-transaccion1.png)

![Detalle adicional de la transacción 2](evidencias/solana-transaccion2.png)
