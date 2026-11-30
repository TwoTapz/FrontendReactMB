package com.maybank.places.exception;

public class FavouriteNotFoundException extends RuntimeException {

    public FavouriteNotFoundException(String placeId) {
        super("No favourite with placeId '" + placeId + "'");
    }
}
