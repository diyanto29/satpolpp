#!/bin/bash
# ==============================================================================
# SCRIPT DEPLOYMENT SATPOL PP ADMIN WEB KE HOME SERVER (TERMUX / CLOUDFLARE)
# Mirroring arsitektur simutasi-asn & iot-sampah di hp-oppo
# ==============================================================================

set -e

SERVER_HOST="${1:-192.168.100.65}"
SERVER_PORT="${2:-8022}"
SERVER_USER="${3:-u0_a241}"
SERVER_PASS="${4:-asdqwe123}"
APP_PORT="3000"
NGINX_PORT="8091"
DOMAIN="satpolpp.darmayutech.my.id"
TUNNEL_ID="11d48896-04a8-4b56-95c2-ea171d4edf95"

SSH_BASE="ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -p $SERVER_PORT"
SCP_BASE="scp -o StrictHostKeyChecking=no -o ConnectTimeout=5 -P $SERVER_PORT"

if command -v sshpass >/dev/null 2>&1 && [ -n "$SERVER_PASS" ]; then
    SSH_EXEC="sshpass -p '$SERVER_PASS' $SSH_BASE"
    SCP_EXEC="sshpass -p '$SERVER_PASS' $SCP_BASE"
else
    SSH_EXEC="$SSH_BASE"
    SCP_EXEC="$SCP_BASE"
fi

echo "========================================================"
echo "🚀 DEPLOYMENT SATPOL PP WEB KE HOME SERVER"
echo "Target Host : $SERVER_USER@$SERVER_HOST:$SERVER_PORT"
echo "Subdomain   : https://$DOMAIN"
echo "Internal VHost Port : $NGINX_PORT -> App Port $APP_PORT"
echo "========================================================"

# 1. Cek Konektivitas Jaringan & SSH ke Home Server
echo "📡 [1/6] Menguji koneksi SSH ke $SERVER_HOST:$SERVER_PORT..."
if ! nc -z -G 2 "$SERVER_HOST" "$SERVER_PORT" 2>/dev/null; then
    echo "❌ Gagal terhubung ke $SERVER_HOST port $SERVER_PORT."
    echo ""
    echo "⚠️  Langkah aktivasi di HP OPPO:"
    echo "   1. Buka aplikasi Termux di HP."
    echo "   2. Jalankan perintah:"
    echo "      termux-wake-lock && sshd"
    echo "   3. Pastikan IP HP sama dengan $SERVER_HOST (cek dengan 'ifconfig wlan0' di Termux)."
    echo "   4. Jika IP berubah (misal 192.168.100.XX), jalankan script ini dengan:"
    echo "      ./deploy_to_homeserver.sh <IP_BARU>"
    exit 1
fi
echo "✅ SSH Server Aktif & Responsif."

# 2. Transfer Paket Aplikasi Produksi (17MB)
echo "📦 [2/6] Mentransfer bundle produksi ke Home Server..."
eval "$SCP_EXEC" "/Users/diyanto/satpollpp/satpolpp-web.tar.gz" "$SERVER_USER@$SERVER_HOST:~/satpolpp-web.tar.gz"

# 3. Ekstrak dan Siapkan Aplikasi di Home Server
echo "⚙️  [3/6] Menyiapkan direktori ~/www/satpolpp di Home Server..."
eval "$SSH_EXEC" "$SERVER_USER@$SERVER_HOST" "'
    mkdir -p ~/www/satpolpp
    tar -xzf ~/satpolpp-web.tar.gz -C ~/www/satpolpp
    rm ~/satpolpp-web.tar.gz
    
    # Cek apakah nodejs terinstall di Termux
    if ! command -v node >/dev/null 2>&1; then
        echo \"Menginstall Node.js di Termux...\"
        pkg install -y nodejs
    fi
    echo \"Versi Node.js di Server:\"
    node -v
'"

# 4. Konfigurasi Nginx Reverse Proxy di Termux
echo "🌐 [4/6] Menyiapkan konfigurasi Nginx di Home Server (Port $NGINX_PORT)..."
eval "$SSH_EXEC" "$SERVER_USER@$SERVER_HOST" "'
    PREFIX_PATH=\"\$(dirname \$(which nginx))/..\"
    NGINX_CONF_DIR=\"\$PREFIX_PATH/etc/nginx\"
    mkdir -p \"\$NGINX_CONF_DIR/conf.d\"

    cat << 'EOF' > \"\$NGINX_CONF_DIR/conf.d/satpolpp.conf\"
server {
    listen $NGINX_PORT;
    server_name $DOMAIN localhost;

    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \"upgrade\";
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}
EOF

    # Pastikan nginx.conf menyertakan include conf.d/*.conf
    if ! grep -q \"conf.d/\*.conf\" \"\$NGINX_CONF_DIR/nginx.conf\"; then
        sed -i \"/http {/a \\    include conf.d/*.conf;\" \"\$NGINX_CONF_DIR/nginx.conf\"
    fi

    # Reload Nginx jika sedang jalan, atau start jika belum
    nginx -t && (nginx -s reload 2>/dev/null || nginx)
'"

# 5. Konfigurasi Cloudflare Tunnel Ingress & Route DNS
echo "☁️  [5/6] Mendaftarkan subdomain $DOMAIN ke Cloudflare Tunnel ($TUNNEL_ID)..."
eval "$SSH_EXEC" "$SERVER_USER@$SERVER_HOST" "'
    CF_CONFIG=\"\$HOME/.cloudflared/config.yml\"
    if [ -f \"\$CF_CONFIG\" ]; then
        if ! grep -q \"$DOMAIN\" \"\$CF_CONFIG\"; then
            # Sisipkan hostname sebelum service http_status:404
            sed -i \"/- service: http_status:404/i \\  - hostname: $DOMAIN\\n    service: http://127.0.0.1:$NGINX_PORT\" \"\$CF_CONFIG\"
            echo \"Aturan ingress berhasil ditambahkan ke config.yml.\"
        fi
    fi

    # Daftarkan DNS CNAME di Cloudflare jika cert.pem tersedia
    if [ -f \"\$HOME/.cloudflared/cert.pem\" ]; then
        cloudflared tunnel route dns $TUNNEL_ID $DOMAIN || true
    fi

    # Restart daemon tunnel jika sedang berjalan
    pkill -f \"cloudflared tunnel run\" || true
    sleep 1
    nohup cloudflared tunnel run > ~/tunnel_simutasi.log 2>&1 &
'"

# 6. Jalankan Server Satpol PP (Next.js Standalone)
echo "🟢 [6/6] Menjalankan service Satpol PP di Home Server..."
eval "$SSH_EXEC" "$SERVER_USER@$SERVER_HOST" "'
    pkill -f \"node server.js\" || true
    cd ~/www/satpolpp
    PORT=$APP_PORT nohup node server.js > ~/satpolpp.log 2>&1 &
    sleep 3
    
    # Verifikasi respon lokal di server
    curl -I http://127.0.0.1:$NGINX_PORT | head -n 5
'"

echo ""
echo "========================================================"
echo "🎉 DEPLOYMENT SELESAI!"
echo "Akses Publik : https://$DOMAIN"
echo "Akses Lokal  : http://$SERVER_HOST:$NGINX_PORT"
echo "========================================================"
