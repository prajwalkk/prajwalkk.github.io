# Serving the site from the Raspberry Pi

GitHub Pages stays the public site. The same build can also go to nginx on the Pi, so the Pi is ready when a custom domain points at it.

1. On the Pi: `sudo apt install nginx rsync`, `sudo mkdir -p /var/www/prajwalkk && sudo chown $USER /var/www/prajwalkk`, then use `nginx.conf` from this folder.
2. Make a deploy key on your PC: `ssh-keygen -t ed25519 -f pi-deploy -N ""`, and add `pi-deploy.pub` to `~/.ssh/authorized_keys` on the Pi.
3. In the repository's settings, under Secrets and variables, Actions:
   - Secrets: `PI_SSH_KEY` (the private key) and `PI_KNOWN_HOSTS` (the output of `ssh-keyscan -p PORT HOST`).
   - Variables: `PI_HOST`, `PI_USER`, and optionally `PI_PATH` (default `/var/www/prajwalkk`) and `PI_PORT` (default 22).

The `pi` job in `.github/workflows/pages.yml` stays off until `PI_HOST` is set. The Pi must be reachable from GitHub's runners (a port forward, or a tunnel such as Tailscale).

Later, for dynamic pages, Astro's Node adapter can run on the Pi behind this nginx.
