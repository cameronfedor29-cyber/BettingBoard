#!/bin/bash
cd "$(dirname "$0")"
./node_modules/.bin/esbuild fb-entry.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=../docs/bb-firebase.js
ls -la ../docs/bb-firebase.js
