# Panel interno de Glysf (`glysf.com/panel/`)

Panel privado para los socios: clientes, consumo de cada uno (tokens de IA, servidor, WhatsApp) y contabilidad de Glysf.

## Activarlo en Easypanel
En el servicio de la web → **Environment**, agrega:

```
PANEL_USUARIO=jose
PANEL_CLAVE=una-clave-larga-de-12-o-mas
PANEL_USUARIO2=noe
PANEL_CLAVE2=otra-clave-larga
PANEL_N8N_CLAVE=(la clave del flujo "Glysf - Consumo de clientes para el panel" en n8n)
```

Luego **Deploy**. Sin estas variables el panel queda cerrado para todos. Las claves nunca van en el repo (es público).

## Qué tiene
- **Resumen:** clientes activos, mensualidades, cobrado, gastos, utilidad, consumo de clientes y alertas (mensualidades vencidas, consumo sin registrar, clientes sin enlace a su panel).
- **Clientes:** ficha de cada empresa con botón **Entrar a su panel**, accesos a n8n, Easypanel y Meta, costos por mes (en pesos o dólares, y quién los paga) y sus pagos.
- **Contabilidad:** ingresos y gastos de Glysf por mes, por categoría, por cobrar/por pagar, reparto de ganancias entre socios (cuánto le toca a cada uno, cuánto ya se le pagó y cuánto falta) y exportación a CSV (abre en Excel).
- **Ajustes:** tasa de cambio (TRM), % de cada socio y % que se queda en Glysf (reserva), y copias de seguridad.

## Reparto de ganancias
Modelo de Glysf: todos los clientes corren en el servidor de Glysf, cada cliente paga su Meta (WhatsApp) y los tokens de IA los pone Glysf de la mensualidad.
- **Entra:** mensualidades, implementación y páginas web cobradas.
- **Sale:** tokens de IA (del consumo automático que paga Glysf, o lo que registres como gasto "Tokens de IA" ese mes), servidor (el valor mensual de Ajustes, o lo que registres como gasto "Servidores" ese mes) y otros gastos. Meta no cuenta.
- **Utilidad → reserva → reparto:** con los deslizadores eliges cuánto se queda en la cuenta de Glysf y cómo se divide entre José y Noé. **Registrar pago** anota lo que se le pasa a cada uno (no cuenta como gasto).
- **Simulador:** mueve clientes, mensualidad, tokens, implementaciones y páginas web para ver cuánto le quedaría a cada uno en un mes.

## Consumo automático
Al abrir el panel se trae solo el consumo de cada cliente desde n8n (flujo **Glysf - Consumo de clientes para el panel**, carpeta *Glysf interno*), a través de `glysf.com/panel/api/consumo`.
- **Cuore:** gasto de WhatsApp (Meta) y de OpenAI del mes, y el saldo aproximado de OpenAI, que deja cada día a las 7 am el flujo *Cuore - Pagos del bot* en Caja Cuore → Servicios.
- Esos costos salen marcados como *automático* y se reemplazan cada vez; lo que escribas a mano no se toca.
- Si el saldo de OpenAI baja de US$1 sale una alerta en el Resumen.
- Necesita `PANEL_N8N_CLAVE` en Easypanel (la misma clave que revisa el nodo *Verificar clave* del flujo).

## Dónde quedan los datos
En el navegador de quien lo usa (localStorage). Descarga una copia desde **Ajustes** seguido; para que el socio vea lo mismo, pásale el archivo y que lo importe. Siguiente paso posible: guardar los datos en el servidor (n8n) para que ambos vean lo mismo al instante y para traer el consumo de tokens solo.
