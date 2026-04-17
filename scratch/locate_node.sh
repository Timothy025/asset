#!/bin/bash
EXTENDED_PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
for dir in $(echo $EXTENDED_PATH | tr ":" " "); do
  if [ -x "$dir/node" ]; then
    echo "FOUND NODE IN $dir"
  fi
  if [ -x "$dir/npm" ]; then
    echo "FOUND NPM IN $dir"
  fi
done
