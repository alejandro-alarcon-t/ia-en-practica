#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node -e 'if (process.versions.node.split(".")[0] !== "24") throw Error("Node.js 24 required")'
npm run check
python3 -m unittest discover -s test -p "*_test.py"
