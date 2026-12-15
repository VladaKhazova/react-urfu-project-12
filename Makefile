.PHONY: install build start

install:
	npm ci

build:
	npm run build

start:
	npx start-server -s ./dist -a 0.0.0.0 -p $${PORT:-5001}