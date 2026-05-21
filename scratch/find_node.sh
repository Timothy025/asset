#!/bin/bash
echo "Searching for node..."
for cmd in node npm npx; do
  echo "--- $cmd ---"
  which $cmd
  command -v $cmd
  whereis $cmd
done

echo "Path: $PATH"
ls -la /usr/local/bin/node /usr/local/bin/npm /opt/homebrew/bin/node /opt/homebrew/bin/npm
