#!/bin/bash
#===============================================================================
# Crumbs & Culture - Deploy to PRD Environment
#===============================================================================
# Usage: ./scripts/deploy-prd.sh
#===============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ENV="prd"
STACK_NAME="prd-cc-infra"
S3_BUCKET="prd-s3-crumbsandculture-web"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(dirname "$SCRIPT_DIR")"

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed"
        exit 1
    fi
}

main() {
    log_info "=============================================="
    log_info "  Crumbs & Culture - PRD Deployment"
    log_info "=============================================="
    log_info ""

    check_aws_cli

    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    REGION=$(aws configure get region)
    log_info "Account: $ACCOUNT_ID | Region: $REGION"
    log_info ""

    # Upload templates
    log_info "Uploading CloudFormation templates..."
    cd "$INFRA_DIR"
    aws s3 sync base/ s3://$S3_BUCKET/infrastructure/base/ --delete
    aws s3 sync api/ s3://$S3_BUCKET/infrastructure/api/ --delete
    aws s3 sync templates/ s3://$S3_BUCKET/infrastructure/templates/ --delete

    # Create/update stack
    log_info "Creating/updating CloudFormation stack..."
    if aws cloudformation describe-stacks --stack-name "$STACK_NAME" &> /dev/null; then
        aws cloudformation update-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://templates/prd-environment.yaml" \
            --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM \
            --parameters ParameterKey=Environment,ParameterValue=prd \
            2>/dev/null || echo "No changes detected"
    else
        aws cloudformation create-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://templates/prd-environment.yaml" \
            --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM \
            --parameters ParameterKey=Environment,ParameterValue=prd \
            > /dev/null
    fi

    log_info "Waiting for stack..."
    aws cloudformation wait stack-create-complete --stack-name "$STACK_NAME" 2>/dev/null || \
    aws cloudformation wait stack-update-complete --stack-name "$STACK_NAME"

    log_info "Stack Outputs:"
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
        --query 'Stacks[0].Outputs' --output table

    log_info ""
    log_info "PRD Deployment Complete!"
}

main "$@"