package com.maybank.places.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FavouriteRequest(
        @NotBlank @Size(max = 255) String placeId,
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Size(max = 500) String address,
        @DecimalMin("-90.0") @DecimalMax("90.0") double lat,
        @DecimalMin("-180.0") @DecimalMax("180.0") double lng) {
}
