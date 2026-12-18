# Lightweight fork image: reuse the official prebuilt metrics image and only overlay the patched plugins
# (rebuilding upstream's full Dockerfile from scratch is slow and no longer reliable)
FROM ghcr.io/lowlighter/metrics:v3.35-beta

# Patched plugins
COPY source/plugins/habits/index.mjs /metrics/source/plugins/habits/index.mjs
COPY source/plugins/base/index.mjs /metrics/source/plugins/base/index.mjs

# Added plugins
COPY source/plugins/ai /metrics/source/plugins/ai
COPY source/templates/classic/partials/ai.ejs /metrics/source/templates/classic/partials/ai.ejs
COPY source/templates/classic/partials/_.json /metrics/source/templates/classic/partials/_.json
