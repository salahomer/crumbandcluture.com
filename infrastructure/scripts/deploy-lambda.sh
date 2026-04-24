#!/bin/bash
#===============================================================================
# Crumbs & Culture - Deploy Lambda Functions
#===============================================================================
# Usage: ./scripts/deploy-lambda.sh [tst|prd]
#===============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ENV="${1:-tst}"
STACK_NAME="${ENV}-cc-infra"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$(dirname "$SCRIPT_DIR")/src"

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

get_stack_output() {
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
        --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" \
        --output text
}

deploy_function() {
    local name="$1"
    local handler="$2"

    log_info "Deploying Lambda: $name"

    # Build the Lambda package
    cd "$SRC_DIR"

    # Create deployment package
    mkdir -p .dist/$name
    cp -r lambda/$handler/* .dist/$name/
    cp -r lambda/shared/* .dist/$name/ 2>/dev/null || true

    # For simplicity, we'll deploy using AWS CLI
    # In production, use SAM or Serverless Framework
    aws lambda update-function-code \
        --function-name "${ENV}-lambda-cc-${name}" \
        --zip-file "fileb://.dist/${name}.zip" \
        --output json 2>/dev/null || log_info "Function may not exist yet, use SAM for initial deployment"

    rm -rf .dist
}

main() {
    log_info "=============================================="
    log_info "  Deploying Lambda Functions to $ENV"
    log_info "=============================================="
    log_info ""

    # Check stack exists
    if ! aws cloudformation describe-stacks --stack-name "$STACK_NAME" &> /dev/null; then
        log_error "Stack $STACK_NAME not found"
        exit 1
    fi

    log_info "Note: For initial Lambda deployment, use SAM CLI:"
    log_info "  sam deploy --stack-name $STACK_NAME --template-file template.yaml --guided"
    log_info ""
    log_info "For subsequent updates, use:"
    log_info "  sam build && sam deploy --no-confirm-changeset"
}

main "$@"