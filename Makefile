.PHONY: start stop restart logs

# Also builds, so it is how to update after pulling new code.
start: secrets/posting.key
	docker compose up -d --build

# Encrypts what the Posts page keeps. A new one means connecting Pixelfed again.
secrets/posting.key:
	mkdir -p secrets
	umask 077 && head -c 32 /dev/urandom | base64 > $@.new
	mv $@.new $@

stop:
	docker compose down

# Applies an edited .env, but not new code.
restart:
	docker compose restart

logs:
	docker compose logs -f
