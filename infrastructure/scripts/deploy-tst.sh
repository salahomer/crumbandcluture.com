#!/bin/bash
#===============================================================================
# Crumbs & Culture - Deploy to TST Environment
#===============================================================================
# Usage: ./scripts/deploy-tst.sh
#===============================================================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Environment
ENV="tst"
STACK_NAME="tst-cc-infra"
S3_BUCKET="tst-s3-crumbsandculture-web"

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(dirname "$SCRIPT_DIR")"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed"
        exit 1
    fi
    log_info "AWS CLI found"
}

check_template() {
    local template="$1"
    if [ ! -f "$template" ]; then
        log_error "Template not found: $template"
        exit 1
    fi
}

# Main deployment
main() {
    log_info "=============================================="
    log_info "  Crumbs & Culture - TST Deployment"
    log_info "=============================================="
    log_info ""

    # Check prerequisites
    check_aws_cli

    # Verify AWS account
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    REGION=$(aws configure get region)
    log_info "Deploying to Account: $ACCOUNT_ID"
    log_info "Deploying to Region: $REGION"
    log_info ""

    # Step 1: Upload CloudFormation templates to S3
    log_info "Step 1: Uploading CloudFormation templates..."
    cd "$INFRA_DIR"

    aws s3 sync base/ s3://$S3_BUCKET/infrastructure/base/ --delete
    aws s3 sync api/ s3://$S3_BUCKET/infrastructure/api/ --delete
    aws s3 sync templates/ s3://$S3_BUCKET/infrastructure/templates/ --delete
    log_info "Templates uploaded successfully"
    log_info ""

    # Step 2: Create or update CloudFormation stack
    log_info "Step 2: Creating/Updating CloudFormation stack..."
    log_info "Stack Name: $STACK_NAME"

    # Check if stack exists
    if aws cloudformation describe-stacks --stack-name "$STACK_NAME" &> /dev/null; then
        log_info "Stack exists, updating..."
        aws cloudformation update-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://templates/tst-environment.yaml" \
            --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM \
            --parameters \
                ParameterKey=Environment,ParameterValue=tst \
            2>/dev/null || log_warn "No changes detected or update failed"
    else
        log_info "Creating new stack..."
        aws cloudformation create-stack \
            --stack-name "$STACK_NAME" \
            --template-body "file://templates/tst-environment.yaml" \
            --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM \
            --parameters \
                ParameterKey=Environment,ParameterValue=tst \
            > /dev/null
    fi

    # Wait for stack completion
    log_info "Waiting for stack to complete..."
    aws cloudformation wait stack-create-complete --stack-name "$STACK_NAME" 2>/dev/null || \
    aws cloudformation wait stack-update-complete --stack-name "$STACK_NAME"

    # Get stack outputs
    log_info ""
    log_info "Stack Outputs:"
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
        --query 'Stacks[0].Outputs' \
        --output table

    log_info ""
    log_info "=============================================="
    log_info "  TST Deployment Complete!"
    log_info "=============================================="
    log_info ""
    log_info "Next steps:"
    log_info "  1. Deploy Lambda functions: ./scripts/deploy-lambda.sh tst"
    log_info "  2. Deploy frontend: ./scripts/deploy-frontend.sh tst"
    log_info ""
}

# Run main
main "$@"