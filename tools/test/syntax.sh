#!/bin/sh
# kijkt elk js-bestand na op schrijffouten (als module). Gebruik: sh tools/test/syntax.sh
cd "$(dirname "$0")/../.." && t=$(mktemp -d) && for f in $(find js -name '*.js'); do cp "$f" "$t/x.mjs"; node --check "$t/x.mjs" 2>&1 | head -4 | sed "s|^|$f: |"; done; rm -rf "$t"
