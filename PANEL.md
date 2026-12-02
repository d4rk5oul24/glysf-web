# Panel interno de Glysf (`glysf.com/panel/`)

Panel privado para los socios: clientes, consumo de cada uno (tokens de IA, servidor, WhatsApp) y contabilidad de Glysf.

## Activarlo en Easypanel
En el servicio de la web → **Environment**, agrega:

```
PANEL_USUARIO=jose
PANEL_CLAVE=una-clave-larga-de-12-o-mas
PANEL_USUARIO2=noe
PANEL_CLAVE2=otra-clave-larga
```

Luego **Deploy**. Sin estas variables el panel queda cerrado para todos. Las claves nunca van en el repo (es público).

## Qué tiene
- **Resumen:** clientes activos, mensualidades, cobrado, gastos, utilidad, consumo de clientes y alertas (mensualidades vencidas, consumo sin registrar, clientes sin enlace a su panel).
- **Clientes:** ficha de cada empresa con botón **Entrar a su panel**, accesos a n8n, Easypanel y Meta, costos por mes (en pesos o dólares, y quién los paga) y sus pagos.
- **Contabilidad:** ingresos y gastos de Glysf por mes, por categoría, por cobrar/por pagar, reparto 50/50 y exportación a CSV (abre en Excel).
- **Ajustes:** tasa de cambio (TRM) y copias de seguridad.

## Dónde quedan los datos
En el navegador de quien lo usa (localStorage). Descarga una copia desde **Ajustes** seguido; para que el socio vea lo mismo, pásale el archivo y que lo importe. Siguiente paso posible: guardar los datos en el servidor (n8n) para que ambos vean lo mismo al instante y para traer el consumo de tokens solo.
