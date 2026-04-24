#!/bin/bash
#===============================================================================
# Crumbs & Culture - Setup Infrastructure
#===============================================================================
# Usage: ./scripts/setup-infra.sh [tst|prd|all]
#===============================================================================

set -e

GREEN='\033[0;32m'
NC='\033[0m'

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }

main() {
    local env="${1:-all}"

    log_info "=============================================="
    log_info "  Crumbs & Culture - Setup Infrastructure"
    log_info "=============================================="
    log_info ""

    if [ "$env" = "tst" ] || [ "$env" = "all" ]; then
        log_info "Deploying TST environment..."
        ./scripts/deploy-tst.sh
    fi

    log_info ""
    log_info "Setup complete!"
}

main "$@"