#!/usr/bin/env bash

set -euo pipefail

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  echo "Usage: ./deploy.sh <s3-bucket-name> [region]"
  exit 1
fi

BUCKET="$1"
REGION="${2:-us-east-1}"

aws s3 sync . "s3://${BUCKET}" \
  --exclude ".DS_Store" \
  --exclude "deploy.sh" \
  --exclude "README.md" \
  --exclude "bucket-policy.json" \
  --region "${REGION}" \
  --delete

echo "Uploaded site artifacts to s3://${BUCKET} in ${REGION}"
