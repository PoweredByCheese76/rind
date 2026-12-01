# Rind's checks: `make ci` runs them all, as in every app. The shared rules
# (secret scan, Semgrep, the ci target) come from PoweredByCheese76/platform's
# ci.mk; Rind adds verify, audit and trivy. It builds no images and deploys
# nothing (ci.env): apps pull it at build time with
# `extends: ['github:PoweredByCheese76/rind#v1']`.
APP := rind
PLATFORM ?= $(HOME)/dev/platform/repo
include $(PLATFORM)/ci.mk

.PHONY: install lint typecheck test verify audit trivy

install:
	pnpm install --frozen-lockfile

lint: install
	pnpm lint

typecheck: install
	pnpm typecheck

test: install
	pnpm test

verify: lint typecheck test

# Its own target: a new advisory can turn it red with no code change.
audit: install
	pnpm audit --audit-level high

trivy: trivy-fs
