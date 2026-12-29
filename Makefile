.PHONY: start stop restart logs

# Also builds, so it is how to update after pulling new code.
start:
	docker compose up -d --build

stop:
	docker compose down

# Applies an edited .env, but not new code.
restart:
	docker compose restart

logs:
	docker compose logs -f
