#!/bin/bash
#===============================================================================
# Crumbs & Culture - Destroy TST Stack
#===============================================================================
# Usage: ./scripts/destroy-tst.sh
#===============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

STACK_NAME="tst-cc-infra"

log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }

main() {
    log_warn "=============================================="
    log_warn "  WARNING: This will DESTROY the TST stack"
    log_warn "=============================================="
    log_warn ""

    read -p "Are you sure? Type 'yes' to confirm: " confirm
    if [ "$confirm" != "yes" ]; then
        log_info "Cancelled"
        exit 0
    fi

    log_info "Deleting CloudFormation stack: $STACK_NAME"
    aws cloudformation delete-stack --stack-name "$STACK_NAME"

    log_info "Waiting for stack deletion..."
    aws cloudformation wait stack-delete-complete --stack-name "$STACK_NAME" || true

    log_info "TST stack destroyed"
}

main "$@"