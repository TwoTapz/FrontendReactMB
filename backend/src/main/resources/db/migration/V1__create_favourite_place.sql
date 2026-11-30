CREATE TABLE favourite_place (
    id         BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    place_id   NVARCHAR(255)      NOT NULL,
    name       NVARCHAR(255)      NOT NULL,
    address    NVARCHAR(500)      NOT NULL,
    lat        FLOAT              NOT NULL,
    lng        FLOAT              NOT NULL,
    created_at DATETIMEOFFSET(7)  NOT NULL CONSTRAINT df_favourite_place_created_at DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT uq_favourite_place_place_id UNIQUE (place_id)
);
