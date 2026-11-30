# Place Finder

React assessment (Intermediate): search for a place with Google Places Autocomplete, see it on a map, keep a Redux history of every search, and mark places as favourites saved in SQL Server through a Spring Boot API.

```
frontend/   React + TypeScript + Redux Toolkit (Thunk) + Tailwind   -> see frontend/README.md
backend/    Spring Boot 4 + JPA + Flyway + SQL Server               -> see backend/README.md
```

## Run everything

You need Node 20+, Java 25, Docker Desktop and a Google Maps API key (see `frontend/README.md`).

```
# 1. Database
cd backend
cp .env.example .env          # set DB_PASSWORD
docker compose up -d

# 2. API (http://localhost:8081, Swagger UI at /swagger-ui.html)
./mvnw spring-boot:run

# 3. Frontend (http://localhost:5173)
cd ../frontend
cp .env.example .env          # set VITE_GOOGLE_MAPS_API_KEY
npm install
npm run dev
```

The favourites feature is optional: if the API is not running, search, map and history still work, and the favourites panel shows a message.

## Tests

```
cd frontend && npm test       # 15 tests
cd backend  && ./mvnw test    # 11 tests
```
