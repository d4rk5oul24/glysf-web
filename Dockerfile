# nginx estable con parches (la rama 1.27 ya no recibe correcciones)
FROM nginx:stable-alpine
# Configuración endurecida
RUN rm -f /etc/nginx/conf.d/default.conf && mkdir -p /etc/nginx/snippets
COPY nginx.conf /etc/nginx/conf.d/glysf.conf
COPY seguridad-headers.conf /etc/nginx/snippets/seguridad-headers.conf
# Solo los archivos públicos de la web
COPY index.html padel.html futbol.html voley.html clinica.html gimnasio.html pilates.html restaurante.html peluqueria.html tienda.html constructora.html muebleria.html administracion.html inmobiliaria.html \
     contable.html abogados.html logistica.html manufactura.html ecommerce.html paginas-web.html \
     negocio.css negocio.js torre3d.js envivo3d.js privacidad.html aviso-legal.html 404.html styles.css app.js site.js \
     favicon.svg favicon-32.png apple-touch-icon.png og.png robots.txt sitemap.xml /usr/share/nginx/html/
COPY envivo/ /usr/share/nginx/html/envivo/
COPY img/ /usr/share/nginx/html/img/
COPY panel/ /usr/share/nginx/html/panel/
# Usuarios del panel interno: se crean al arrancar desde las variables de entorno de Easypanel
COPY panel-acceso.sh /docker-entrypoint.d/40-panel-acceso.sh
RUN chmod 755 /docker-entrypoint.d/40-panel-acceso.sh
RUN chmod -R a-w /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
