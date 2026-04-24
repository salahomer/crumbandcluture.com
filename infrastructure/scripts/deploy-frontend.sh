#!/bin/bash
#===============================================================================
# Crumbs & Culture - Deploy Frontend
#===============================================================================
# Usage: ./scripts/deploy-frontend.sh [tst|prd]
#===============================================================================

set -e

GREEN='\033[0;32m'
NC='\033[0m'

ENV="${1:-tst}"
STACK_NAME="${ENV}-cc-infra"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$(dirname "$SCRIPT_DIR")/src"

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }

get_stack_output() {
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
        --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" \
        --output text
}

main() {
    log_info "=============================================="
    log_info "  Deploying Frontend to $ENV"
    log_info "=============================================="
    log_info ""

    BUCKET=$(get_stack_output "WebBucketName")
    if [ -z "$BUCKET" ]; then
        log_info "WebBucketName not found in stack outputs"
        exit 1
    fi

    log_info "Uploading to S3 bucket: $BUCKET"

    # Upload frontend files
    aws s3 sync "$SRC_DIR/frontend/" "s3://$BUCKET/" \
        --exclude "*.map" \
        --exclude "node_modules/*" \
        --delete

    CLOUDFRONT=$(get_stack_output "CloudFrontDistributionId" 2>/dev/null)
    if [ -n "$CLOUDFRONT" ]; then
        log_info "Invalidating CloudFront cache..."
        aws cloudfront create-invalidation \
            --distribution-id "$CLOUDFRONT" \
            --paths "/*" \
            --output json
    fi

    DOMAIN=$(get_stack_output "CloudFrontDomainName" 2>/dev/null)
    log_info ""
    log_info "Frontend deployed!"
    if [ -n "$DOMAIN" ]; then
        log_info "URL: https://$DOMAIN"
    fi
}

main "$@"