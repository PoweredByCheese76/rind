# Rind's checks: `make ci` runs them all, as in every app. The shared rules
# (secret scan, Semgrep, the ci target) come from PoweredByCheese76/platform's
# ci.mk; Rind adds verify, audit and trivy. It builds no images and deploys
# nothing (ci.env): apps pull it at build time with
# `extends: ['github:PoweredByCheese76/rind#v1']`.
APP := rind
PLATFORM ?= $(HOME)/dev/platform/repo
include $(PLATFORM)/ci.mk

.PHONY: install lint typecheck consumer test verify audit trivy

install:
	pnpm install --frozen-lockfile

lint: install
	pnpm lint

typecheck: install
	pnpm typecheck

test: install
	pnpm test

# An app extending Rind the way the family does (.consumer/): from a copy
# under node_modules, which an app's tsconfig excludes. Catches anything
# that only works when Rind is the project itself, such as global types.
consumer: install
	rm -rf .consumer/node_modules
	mkdir -p .consumer/node_modules/rind
	cp -R nuxt.config.ts app shared .consumer/node_modules/rind/
	pnpm exec nuxt prepare .consumer
	pnpm exec nuxt typecheck .consumer

verify: lint typecheck consumer test

# Its own target: a new advisory can turn it red with no code change.
audit: install
	pnpm audit --audit-level high

trivy: trivy-fs
