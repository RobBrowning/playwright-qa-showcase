#!/usr/bin/env bash
# Runs the visual comparison specs inside the official Playwright image (ADR 0008),
# so baselines made on a Mac are byte-for-byte the ones CI compares against.
# Extra arguments go to `playwright test`, for example --update-snapshots or --list.
set -euo pipefail

cd "$(dirname "$0")/.."

# The image tag must match the pinned @playwright/test version (issue #18, AC-1).
# Read it from package.json so the two can never drift apart.
PW_VERSION="$(node -p "require('./package.json').devDependencies['@playwright/test']")"
if [[ ! "$PW_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "@playwright/test must be pinned to an exact version, found: $PW_VERSION" >&2
  exit 1
fi
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"

# linux/amd64 matches the GitHub Actions runners. On Apple Silicon this runs under
# emulation: slower, but renders the same pixels as CI.
echo "Visual specs in ${IMAGE} (linux/amd64)"

# The second volume keeps the container's Linux node_modules out of your checkout.
docker run --rm --init --ipc=host \
  --platform linux/amd64 \
  -v "$PWD":/work \
  -v /work/node_modules \
  -w /work \
  -e PW_VISUAL=1 \
  "$IMAGE" \
  /bin/bash -c 'npm ci --no-audit --no-fund --loglevel=error && npx playwright test --project=visual "$@"' _ "$@"
