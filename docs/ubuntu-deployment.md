# Deploy Graphics Lab on Ubuntu

The course runs as one Nginx container. It serves `index.html` at `/`; lesson
navigation uses URL fragments such as `/#lesson/pipeline/learn`. There is no
backend, database, build toolchain, or Docker volume to configure. The intermediate
course is served at `/intermediate/`, with direct links such as
`/intermediate/#chapter/transforms`. Both courses are copied into the same image.

These instructions target Ubuntu Server 22.04, 24.04, or 26.04 LTS with `sudo`
access. They use Docker Engine and the `docker compose` plugin. The application
container uses Alpine Linux and runs on the Ubuntu host.

## 1. Install Docker Engine and Compose

If Docker is already installed, check `sudo docker version` and
`sudo docker compose version`, then continue to step 2. For a fresh Ubuntu host,
configure Docker's official package repository:

```bash
sudo apt update
sudo apt install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker version
sudo docker compose version
```

For an existing installation from another package source, follow Docker's
[Ubuntu installation guide](https://docs.docker.com/engine/install/ubuntu/)
to resolve conflicting packages first. The commands below use `sudo`, so adding
your account to the Docker group is unnecessary.

## 2. Get the course and configure the port

```bash
git clone https://github.com/moono/computer-graphics-101.git
cd computer-graphics-101
cp .env.example .env
```

Edit `.env` if needed:

```dotenv
BIND_ADDRESS=0.0.0.0
PORT=8080
```

| Setting | Default | Meaning |
| --- | --- | --- |
| `BIND_ADDRESS` | `0.0.0.0` | Listen on all host IPv4 interfaces; use `127.0.0.1` for a reverse proxy running on the same host |
| `PORT` | `8080` | Host HTTP port; choose another unused port if necessary |

The container always listens on port `80`. Compose uses these settings only for
the host port mapping. `.env` is ignored by Git and excluded from the image.

## 3. Build and start

From the repository directory:

```bash
sudo docker compose config --quiet
sudo docker compose build --pull
sudo docker compose up -d --wait
sudo docker compose ps
curl --fail http://127.0.0.1:8080/ -o /dev/null
```

Use your configured port in `curl` if you changed `PORT`. `--wait` waits for the
container's HTTP health check to pass. A successful `ps` output shows the service
as healthy. The health check requests the actual course page, not a separate
status-only endpoint.

Open `http://SERVER_IP:8080` in a browser, replacing `SERVER_IP` with the server's
address. The first visit should be Korean; **English** switches languages and
the choice survives a refresh. Try an interactive lab and a quiz, then switch
languages to check that the course state remains available.

Allow inbound TCP traffic on the selected port in your hosting provider's
firewall/security group and any applicable host network rules. Docker-published
ports can bypass UFW rules; use Docker-aware filtering when restricting access.
See [Docker's firewall documentation](https://docs.docker.com/engine/network/packet-filtering-firewalls/).

This setup serves HTTP. To use an existing HTTPS reverse proxy on the same host,
set `BIND_ADDRESS=127.0.0.1`, recreate the service with
`sudo docker compose up -d --wait`, and proxy your domain to
`http://127.0.0.1:8080`. Configure the domain's DNS and certificate in that proxy.
A proxy in another container needs a shared Docker network and the service's
container port instead of the host's loopback address.

## 4. Update and operate

To deploy repository updates and refresh the Nginx base image:

```bash
git pull --ff-only
sudo docker compose build --pull
sudo docker compose up -d --wait
sudo docker compose ps
```

The Dockerfile follows the official `nginx:stable-alpine` tag. `build --pull`
refreshes that base image. Both page edits and Nginx configuration changes need
a rebuild; a container restart alone does not include changed files.
This also applies when adding the intermediate course to an existing deployment:
pull the changes, rebuild, and recreate the service using the commands above.

Useful commands, run from the repository directory:

```bash
# Recent logs (Ctrl+C stops following logs; the service stays running).
sudo docker compose logs --tail=100 -f graphics-lab

# Validate the running Nginx configuration.
sudo docker compose exec graphics-lab nginx -t

# Restart the current image.
sudo docker compose restart graphics-lab

# Stop and remove this project's containers and network.
sudo docker compose down
```

`restart: unless-stopped` starts the service again after Docker or the host
restarts, unless you stopped it explicitly. Logs rotate at 10 MB, with up to
three files. A failed health check reports the container as unhealthy; it does
not itself restart a process that is still running.

Progress and language are stored in each visitor's browser, so image rebuilds
and container removal do not erase them. Keep the same public scheme, hostname,
and port if you want visitors to retain access to their existing saved state.
There is no server-side learner database to back up or restore.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `docker: 'compose' is not a docker command` | Install `docker-compose-plugin` from Docker's package repository. |
| Permission denied on the Docker socket | Use `sudo docker compose ...` as shown above. |
| Port is already allocated | Choose an unused `PORT` in `.env`, then run `sudo docker compose up -d --wait`. |
| Page works on the server but not remotely | Check `BIND_ADDRESS`, the selected port, provider firewall, and Docker-aware host filtering. |
| Service is unhealthy | Read `sudo docker compose logs --tail=100 graphics-lab` and run `sudo docker compose exec graphics-lab wget -q -O /dev/null http://127.0.0.1/`. |
| Course still shows older content | Rebuild the image, recreate the service, and reload the browser. Nginx sends `Cache-Control: no-cache` for revalidation. |
| A returning visitor sees English | That browser has a saved English preference; select **한국어** to change it. |
| Language or progress disappears on refresh | Check whether browser storage is blocked or the public URL changed. |
