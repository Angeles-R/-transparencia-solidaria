# Pruebas y evidencias — Transparencia Solidaria

**Fecha:** 29 de noviembre de 2026  
**Programa:** `9TWFRqedPxuPewgFYayhLyKB4p6xy3zMw4v5yVASkkVk`  
**Red:** Solana Devnet

## 1. Objetivo

Documentar las pruebas automatizadas del programa Anchor, la compilación del frontend y la evidencia de una transacción real en Solana Devnet.

## 2. Entorno

- Rust y Anchor.
- LiteSVM para pruebas automatizadas.
- React y Vite para el frontend.
- Codama para generar el cliente JavaScript.
- Solana Devnet para la transacción de evidencia.

## 3. Pruebas automatizadas

Comando:

`cargo test --manifest-path programs/transparencia-solidaria/Cargo.toml`

**Resultado: 6 pruebas aprobadas, 0 fallidas.**

| Prueba | Resultado |
|---|---|
| Registro válido de donación | Aprobada |
| Rechazo de monto cero y referencia vacía | Aprobada |
| Actualización de donación | Aprobada |
| Cancelación y conservación del historial | Aprobada |
| Rechazo de actualización por otra wallet | Aprobada |
| Rechazo de actualización después de cancelar | Aprobada |

Las pruebas verifican la creación de PDA, los datos almacenados, la autoridad de la cuenta y el estado activo de la donación.

**Alcance:** las seis pruebas se ejecutan localmente en LiteSVM. No son seis transacciones independientes en Devnet.

## 4. Compilación del programa

Se ejecutó `anchor build`.

Resultado observado:
- Compilación del perfil release optimizado.
- Generación del IDL en `target/idl/transparencia_solidaria.json`.

## 5. IDL y cliente

Se comparó el IDL generado por Anchor con el de la aplicación.

Program ID coincidente:
`9TWFRqedPxuPewgFYayhLyKB4p6xy3zMw4v5yVASkkVk`

Instrucciones:
- `register_donation`
- `update_donation`
- `cancel_donation`

Cuenta:
- `DonationRecord`

Se actualizó `app/idl.json` y se regeneró el cliente JavaScript mediante Codama.

## 6. Compilación del frontend

Comando: `npm run build`

Resultado observado:
- Vite 8.3.8.
- 2,239 módulos transformados.
- Compilación de producción exitosa.
- JavaScript generado: aproximadamente 388.75 kB.

## 7. Transacción real en Devnet

Se verificó una transacción de registro de donación.

- Operación: Register Donation.
- Resultado: Success / Finalized.
- Donación: ID 4.
- Monto: $1 MXN.

Firma:

`2Lj94QJpwkf3XurH1uKmi9m4ygeeXRuLuZsqcVxp1KLFzJPNAXDanvTSCeavRFJh7CtdzjzxmwX3xyxT2AyWfts1`

[Consultar transacción en Solana Explorer (Devnet)](https://explorer.solana.com/tx/2Lj94QJpwkf3XurH1uKmi9m4ygeeXRuLuZsqcVxp1KLFzJPNAXDanvTSCeavRFJh7CtdzjzxmwX3xyxT2AyWfts1?cluster=devnet)

Esta evidencia corresponde al registro. No demuestra por sí sola que actualización y cancelación se hayan probado en Devnet.

## 8. Pendientes de validación

- Verificar actualización y cancelación en Devnet si se requieren evidencias de red.
- Confirmar que el programa desplegado corresponda al código fuente entregado.
- Conservar capturas de pruebas, aplicación y transacciones.
- Completar las evidencias específicas de los talleres complementarios.

## 9. Conclusión

La versión local del programa supera seis pruebas automatizadas de registro, validación, actualización, cancelación y control de autoridad. El frontend compila correctamente en producción y existe evidencia independiente de un registro real en Solana Devnet.

Las pruebas locales y la evidencia de Devnet se presentan por separado.
