# Makefile for DevTools Learning Suite

.PHONY: help install autoload refresh up down serve lint-md install-hooks git-push hub-list hub-run hub-up hub-doctor k8s-apply

# Default target
help:
	@echo "DevTools Learning Suite Manage Tool"
	@echo "Usage:"
	@echo "  make install    Install PHP dependencies"
	@echo "  make autoload   Dump Composer autoloader"
	@echo "  make refresh    Clean vendor folder and reinstall"
	@echo "  make up         Start Docker containers (if docker-compose exists)"
	@echo "  make down       Stop Docker containers"
	@echo "  make serve      Start built-in PHP server (localhost:8000)"
	@echo "  make git-push   Add, commit and push changes (Usage: make git-push MSG='Your message')"
	@echo ""
	@echo "Hub CLI Commands:"
	@echo "  make hub-list     List all apps"
	@echo "  make hub-run APP=x Run an app localy (e.g. make hub-run APP=Conversor)"
	@echo "  make hub-up APP=x  Up an app with Docker Compose"
	@echo "  make hub-doctor   Check system health"
	@echo ""
	@echo "Quality & Dev Commands:"
	@echo "  make lint-md      Check Markdown formatting (MD022, MD032, MD037, MD047)"
	@echo "  make validate     Run linters and static analysis"
	@echo "  make test         Run health tests"
	@echo "  make catalog      Regenerate app catalog"
	@echo ""
	@echo "Kubernetes Commands:"
	@echo "  make k8s-apply APP=x Apply K8s manifest for an app"

install:
	composer install

autoload:
	composer dump-autoload -o

refresh:
	rm -rf vendor
	composer install

up:
	docker-compose up -d || echo "docker-compose up failed, check your config"

down:
	docker-compose down

serve:
	php scripts/check_php_runtime.php
	php -d session.upload_progress.enabled=0 -S 127.0.0.1:8000 -t .

git-push:
	@$(MAKE) lint-md || (echo "\nFix Markdown errors before pushing!" && exit 1)
	git add .
	git commit -m "$(MSG)"
	git push origin main

lint-md:
	@echo "--- Checking Markdown lint ---"
	npx markdownlint-cli2 "**/*.md" --ignore node_modules
	@echo "--- Markdown OK ---"

install-hooks:
	@echo "Installing git hooks..."
	cp scripts/hooks/pre-push .git/hooks/pre-push
	chmod +x .git/hooks/pre-push
	@echo "pre-push hook installed. Markdown will be checked before every push."

ifeq ($(OS),Windows_NT)
    HUB_CLI := powershell -ExecutionPolicy Bypass -File .\hub.ps1
else
    HUB_CLI := bash hub.sh
endif

hub-list:
	$(HUB_CLI) list

hub-run:
	$(HUB_CLI) run $(APP)

hub-up:
	$(HUB_CLI) up $(APP)

hub-doctor:
	$(HUB_CLI) doctor

k8s-apply:
	kubectl apply -k k8s/demo/

smoke:
	@echo "Levantando entorno con Docker..."
	docker-compose up -d
	@echo "Esperando healthcheck (30s)..."
	@timeout 30 || echo "Wait..."
	@docker ps --filter "name=devtools-suite-web" --format "{{.Status}}"
	@echo "Apagando..."
	docker-compose down

# Quality Proxy
ifeq ($(OS),Windows_NT)
    DEV_SCRIPT := powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1
else
    DEV_SCRIPT := ./scripts/dev.sh
endif

validate:
	$(DEV_SCRIPT) revisar

test:
	$(DEV_SCRIPT) probar

catalog:
	$(DEV_SCRIPT) catalogo
