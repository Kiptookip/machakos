#!/usr/bin/env bash
# Pulls the images GitHub Actions just built and restarts the Machakos stack.
# Run by .github/workflows/deploy.yml over SSH after the code is fetched; safe to run
# by hand too: `IMAGE_TAG=latest bash scripts/deploy.sh` (needs `docker login ghcr.io`).
# Touches only the `machakos` Compose project - the other apps on this server are untouched.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../deploy"
export IMAGE_TAG="${IMAGE_TAG:-latest}"

for f in db.env api.env; do
  [[ -f $f ]] || { echo "Missing deploy/$f - create it on the server first (see deploy/*.env.example)"; exit 1; }
done

docker compose pull api web
# Point :latest at what is about to run, so manual `docker compose run api ...`
# (seed, admin scripts) uses the same code as the live container.
for app in api web; do
  docker tag "ghcr.io/kiptookip/machakos-$app:$IMAGE_TAG" "ghcr.io/kiptookip/machakos-$app:latest"
done
docker compose up -d --remove-orphans   # api runs `prisma migrate deploy` on start
docker compose ps

# Keep the 3 newest images of each app so a rollback is one command, drop the rest.
for app in api web; do
  docker images "ghcr.io/kiptookip/machakos-$app" --format '{{.ID}}' | awk '!seen[$0]++' | tail -n +4 | xargs -r docker rmi 2>/dev/null || true
done
