#!/usr/bin/env sh
# Minimal wait-for-it for Alpine/busybox
set -e

HOST="$1"
PORT="$2"
TIMEOUT="${3:-30}"

if [ -z "$HOST" ] || [ -z "$PORT" ]; then
  echo "Usage: wait-for-it.sh host port [timeout]" >&2
  exit 1
fi

echo "Waiting for $HOST:$PORT for up to ${TIMEOUT}s..."
for i in $(seq 1 "$TIMEOUT"); do
  nc -z "$HOST" "$PORT" 2>/dev/null && exit 0
  sleep 1
done

echo "Timeout after ${TIMEOUT}s waiting for $HOST:$PORT" >&2
exit 1
