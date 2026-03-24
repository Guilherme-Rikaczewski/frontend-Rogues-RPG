#!/bin/sh
set -eu

: "${VITE_API_BASE_URL:=http://backend:8000}"

sed "s|\${VITE_API_BASE_URL}|${VITE_API_BASE_URL}|g" \
  /usr/share/nginx/html/runtime-config.template.js \
  > /usr/share/nginx/html/runtime-config.js

exec nginx -g 'daemon off;'
