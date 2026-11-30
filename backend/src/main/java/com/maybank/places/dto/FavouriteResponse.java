package com.maybank.places.dto;

import com.maybank.places.entity.FavouritePlace;
import java.time.Instant;

public record FavouriteResponse(
        String placeId, String name, String address, double lat, double lng, Instant createdAt) {

    public static FavouriteResponse from(FavouritePlace f) {
        return new FavouriteResponse(
                f.getPlaceId(), f.getName(), f.getAddress(), f.getLat(), f.getLng(), f.getCreatedAt());
    }
}
