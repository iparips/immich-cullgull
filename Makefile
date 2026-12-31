.PHONY: start stop restart logs

# Both pick up new code and an edited .env. Compose alone does not notice an edited .env.
start restart: secrets/posting.key
	docker compose up -d --build --force-recreate

# Encrypts what the Posts page keeps. A new one means connecting Pixelfed again.
secrets/posting.key:
	mkdir -p secrets
	umask 077 && head -c 32 /dev/urandom | base64 > $@.new
	mv $@.new $@

stop:
	docker compose down

logs:
	docker compose logs -f
