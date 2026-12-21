# Deploy SolarLink to a VPS with Docker + Caddy

Target: a fresh Ubuntu 22.04/24.04 VPS, no database for now (the site uses
`fallbackProjects` and the quote form falls back to a WhatsApp link).
The server **never pulls images**: CI builds the image and streams it over SSH
(`docker save | ssh docker load`). Caddy is installed with apt, not as a container.

Placeholders used below: `SERVER_IP`, `deploy`, `example.com`.

## 1. DNS

At your DNS provider, create:

- `A` record `example.com` → `SERVER_IP`
- `A` record `www.example.com` → `SERVER_IP` (or a `CNAME` → `example.com`)

Wait for propagation before enabling HTTPS: `nslookup example.com`.

## 2. First login and a non-root user

```bash
ssh root@SERVER_IP
adduser deploy
usermod -aG sudo deploy
```

From your laptop, install your public key for the new user:

```powershell
ssh-copy-id deploy@SERVER_IP
```

Then log in as `deploy` for the rest of the steps.

## 3. SSH hardening (key-only)

```bash
sudo tee /etc/ssh/sshd_config.d/99-hardening.conf > /dev/null <<'EOF'
PasswordAuthentication no
PubkeyAuthentication yes
PermitRootLogin no
EOF
sudo sshd -t && sudo systemctl reload ssh
```

Keep your current session open until you have verified a new key-based login.

## 4. Firewall

```bash
sudo apt-get update
sudo apt-get install -y ufw
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 5. Swap (only if RAM is under 2 GB)

```bash
free -h
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 6. Docker Engine and Compose

```bash
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
  sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker deploy
```

If the Docker apt repo is unreachable, use the distro packages instead:

```bash
sudo apt-get install -y docker.io docker-compose-v2
sudo usermod -aG docker deploy
```

Log out and back in so the `docker` group applies.

## 7. Caddy (apt package, not a container)

```bash
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | \
  sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | \
  sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update
sudo apt-get install -y caddy
```

Copy `deploy/Caddyfile`, replace `example.com` with your domain, then:

```bash
sudo cp Caddyfile /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Before DNS is ready, use the commented HTTP-only block in the Caddyfile.

## 8. Application directory and environment

```bash
sudo mkdir -p /opt/solarlink
sudo chown deploy:deploy /opt/solarlink
```

Create `/opt/solarlink/.env` (variable names only here; fill in values on the
server, never commit them):

```dotenv
NODE_ENV=production
# Public values are baked into the image at build time by CI.
# These runtime values are only needed by server code.
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

With no database, the Supabase values can stay empty.

```bash
chmod 600 /opt/solarlink/.env
```

## 9. Unattended security updates

```bash
sudo apt-get install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## 10. Deploy

Normally GitHub Actions does this (`.github/workflows/deploy-vps.yml`): it
builds `solarlink-web`, saves it, and loads it on the server over SSH, then
runs:

```bash
docker compose -f /opt/solarlink/docker-compose.prod.yml up -d
```

Manual first deploy (no registry on the server):

```powershell
# on your machine, after a local or CI build
docker save solarlink-web:latest | gzip > solarlink-web.tar.gz
scp solarlink-web.tar.gz deploy@SERVER_IP:/tmp/
```

```bash
ssh deploy@SERVER_IP
gunzip -c /tmp/solarlink-web.tar.gz | docker load
docker compose -f /opt/solarlink/docker-compose.prod.yml up -d
```

## 11. Rollback

The deploy workflow tags the running image as `solarlink-web:previous` before
loading a new one. To roll back on the server:

```bash
docker tag solarlink-web:previous solarlink-web:latest
docker compose -f /opt/solarlink/docker-compose.prod.yml up -d
```

## 12. Logs

```bash
docker compose -f /opt/solarlink/docker-compose.prod.yml logs -f web
docker inspect --format '{{.State.Health.Status}}' solarlink-web
sudo journalctl -u caddy -f
```

## 13. GitHub settings used by the workflow

Secrets (never printed):

- `SSH_PRIVATE_KEY`, `SSH_HOST`, `SSH_USER`, `SSH_KNOWN_HOSTS`, optional `SSH_PORT`

Variables (public):

- `SITE_URL` (e.g. `https://example.com`)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (empty while there is no database)

Environment `production` with required reviewers gates the deploy job.
