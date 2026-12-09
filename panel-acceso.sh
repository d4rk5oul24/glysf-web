#!/bin/sh
# Crea el archivo de usuarios del panel interno (/panel/) a partir de las variables de entorno
# que se ponen en Easypanel. Nunca se guardan claves en el repo (es público).
#   PANEL_USUARIO / PANEL_CLAVE     -> socio 1
#   PANEL_USUARIO2 / PANEL_CLAVE2   -> socio 2 (opcional)
# Sin variables, el panel queda cerrado para todos.
set -eu

DIR=/etc/nginx/panel
ARCHIVO="$DIR/usuarios"
mkdir -p "$DIR"
: > "$ARCHIVO"

agregar() {
  usuario="$1"; clave="$2"
  [ -n "$usuario" ] && [ -n "$clave" ] || return 0
  case "$usuario" in *:*) echo "panel: el usuario '$usuario' no puede tener ':'" >&2; return 0;; esac
  if [ "${#clave}" -lt 12 ]; then
    echo "panel: la clave de '$usuario' tiene menos de 12 caracteres; no se activa ese usuario" >&2
    return 0
  fi
  if command -v openssl >/dev/null 2>&1; then
    hash=$(printf '%s' "$clave" | openssl passwd -apr1 -stdin)
    printf '%s:%s\n' "$usuario" "$hash" >> "$ARCHIVO"
  else
    printf '%s:{PLAIN}%s\n' "$usuario" "$clave" >> "$ARCHIVO"
  fi
  echo "panel: usuario '$usuario' activado"
}

agregar "${PANEL_USUARIO:-}" "${PANEL_CLAVE:-}"
agregar "${PANEL_USUARIO2:-}" "${PANEL_CLAVE2:-}"

[ -s "$ARCHIVO" ] || echo "panel: sin PANEL_USUARIO/PANEL_CLAVE; /panel/ queda cerrado" >&2

# Clave que nginx manda a n8n para traer el consumo de los clientes (/panel/api/consumo).
N8N="$DIR/n8n.conf"
CLAVE_N8N="${PANEL_N8N_CLAVE:-}"
case "$CLAVE_N8N" in *[!A-Za-z0-9]*) echo "panel: PANEL_N8N_CLAVE solo puede tener letras y números" >&2; CLAVE_N8N="";; esac
printf 'proxy_set_header X-Glysf-Clave "%s";\n' "$CLAVE_N8N" > "$N8N"
[ -n "$CLAVE_N8N" ] || echo "panel: sin PANEL_N8N_CLAVE; el consumo automático no se va a cargar" >&2
chmod 644 "$N8N"

chown root:nginx "$ARCHIVO" 2>/dev/null || true
chmod 640 "$ARCHIVO"
