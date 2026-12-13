#!/usr/bin/env bash
# Sync the built static site to S3 and invalidate CloudFront.
# Required env: S3_BUCKET   Optional: CF_DISTRIBUTION_ID
set -euo pipefail
: "${S3_BUCKET:?Set S3_BUCKET, e.g. export S3_BUCKET=my-portfolio-bucket}"
cd "$(dirname "$0")/.."
aws s3 sync . "s3://$S3_BUCKET" --delete \
  --exclude ".git/*" --exclude "node_modules/*" --exclude "content/*" --exclude "scripts/*" --exclude "build.mjs" \
  --exclude "package.json" --exclude "*.md" --exclude "public/*" --exclude ".*" \
  --cache-control "public,max-age=300"
aws s3 cp assets "s3://$S3_BUCKET/assets" --recursive --cache-control "public,max-age=31536000,immutable"
[ -n "${CF_DISTRIBUTION_ID:-}" ] && aws cloudfront create-invalidation --distribution-id "$CF_DISTRIBUTION_ID" --paths "/*"
echo "Deployed."
