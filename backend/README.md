# Places Backend

Spring Boot REST API that stores favourite places in SQL Server for the Place Finder frontend.

**Stack:** Java 25, Spring Boot 4.2, Spring Data JPA, Flyway, SQL Server 2022 (Docker), Maven, springdoc (Swagger UI).

## Run

1. `cp .env.example .env` and set `DB_PASSWORD` (8+ characters with upper case, lower case and a digit).
2. `docker compose up -d` starts SQL Server on host port **1435** and creates `PLACESDB`.
3. `./mvnw spring-boot:run` starts the API on **http://localhost:8081**. Flyway creates the table on first start.
4. Swagger UI: http://localhost:8081/swagger-ui.html

Ports differ from the Cards backend (8080 / 1434) so both can run together.

## Endpoints

| Method | Path | Result |
|---|---|---|
| GET | `/api/favourites` | All favourites, newest first |
| POST | `/api/favourites` | `201` when saved, `200` if that place was already a favourite (idempotent) |
| DELETE | `/api/favourites/{placeId}` | `204`, or `404` if not found |

Request body for POST: `placeId`, `name`, `address`, `lat` (-90..90), `lng` (-180..180). Invalid bodies return `400` with an `errors` list.

## Design notes

- `place_id` (the Google place ID) has a unique key, so double-clicks and concurrent requests cannot create duplicates. A race is caught and returns the winning row.
- `created_at` is `DATETIMEOFFSET`, matching how Hibernate maps `Instant`; schema validation (`ddl-auto: validate`) fails fast if the table and entity drift apart.
- CORS allows only the origin in `CORS_ALLOWED_ORIGINS` (default `http://localhost:5173`) on `/api/**`.
- Layers: controller -> service -> repository; DTOs are records; errors use RFC 7807 `ProblemDetail`.

## Tests

`./mvnw test` runs 11 unit tests (service logic and controller behaviour with mocked collaborators). They do not need Docker.
