#!/usr/bin/env bash
set -euo pipefail

SITE_DOMAIN="${SITE_DOMAIN:-khyron.cn}"
RELEASE_URL="${RELEASE_URL:-https://github.com/Roisten/new-year-2027-studio/releases/latest/download/new-year-2027-studio-dist.tar.gz}"

detect_openresty_www() {
  if command -v docker >/dev/null 2>&1; then
    local container www_src
    container="$(docker ps --format '{{.Names}}' | grep -i 'openresty' | head -n 1 || true)"
    if [[ -n "$container" ]]; then
      www_src="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/www"}}{{.Source}}{{end}}{{end}}' "$container" 2>/dev/null || true)"
      if [[ -n "$www_src" && -d "$www_src" ]]; then
        echo "$www_src"
        return 0
      fi
    fi
  fi

  for candidate in "/opt/1panel/apps/openresty/openresty/www" "/opt/1panel/www"; do
    if [[ -d "$candidate" ]]; then
      echo "$candidate"
      return 0
    fi
  done

  echo "/opt/1panel/apps/openresty/openresty/www"
}

WWW_HOST_DIR="$(detect_openresty_www)"
DEPLOY_DIR="${DEPLOY_DIR:-${WWW_HOST_DIR}/sites/${SITE_DOMAIN}/app}"
CONTAINER_ALIAS="/www/sites/${SITE_DOMAIN}/app"

# If a custom DEPLOY_DIR was supplied inside WWW_HOST_DIR, reflect its container path.
if [[ "$DEPLOY_DIR" == "${WWW_HOST_DIR}/"* ]]; then
  CONTAINER_ALIAS="/www/${DEPLOY_DIR#"${WWW_HOST_DIR}/"}"
fi

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

echo "==> 1/3 Downloading release bundle..."
echo "    Source: ${RELEASE_URL}"
curl -fSL --retry 3 --connect-timeout 15 "$RELEASE_URL" -o "${TMP_DIR}/dist.tar.gz"

echo "==> 2/3 Extracting and verifying bundle..."
mkdir -p "${TMP_DIR}/unpacked"
tar -xzf "${TMP_DIR}/dist.tar.gz" -C "${TMP_DIR}/unpacked"

if [[ ! -f "${TMP_DIR}/unpacked/index.html" ]]; then
  echo "ERROR: index.html not found inside downloaded archive." >&2
  exit 1
fi

echo "==> 3/3 Deploying to ${DEPLOY_DIR} ..."
mkdir -p "$DEPLOY_DIR"
rm -rf "${DEPLOY_DIR}/assets"
cp -a "${TMP_DIR}/unpacked/." "$DEPLOY_DIR/"
chmod -R a+rX "$DEPLOY_DIR"

echo ""
echo "✅ 部署完成！"
echo "   宿主机目录: ${DEPLOY_DIR}"
echo "   OpenResty 容器内路径: ${CONTAINER_ALIAS}"
echo ""
echo "如果尚未在 1Panel 中配置 /app/ 路由，请打开："
echo "  1Panel → 网站 → ${SITE_DOMAIN} → 配置 → 配置文件"
echo "在 server { ... } 块内（建议放在 proxy/*.conf 之前）粘贴以下内容并保存："
echo "------------------------------------------------------------"
cat <<EOF
location = /app {
    return 301 /app/;
}

location ^~ /app/assets/ {
    alias ${CONTAINER_ALIAS}/assets/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    access_log off;
}

location ^~ /app/ {
    alias ${CONTAINER_ALIAS}/;
    index index.html;
    try_files \$uri \$uri/ /app/index.html;
    add_header Cache-Control "no-cache";
}
EOF
echo "------------------------------------------------------------"
echo "保存重载后即可访问：https://${SITE_DOMAIN}/app/"
