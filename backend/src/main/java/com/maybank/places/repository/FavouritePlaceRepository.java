package com.maybank.places.repository;

import com.maybank.places.entity.FavouritePlace;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavouritePlaceRepository extends JpaRepository<FavouritePlace, Long> {

    Optional<FavouritePlace> findByPlaceId(String placeId);

    List<FavouritePlace> findAllByOrderByCreatedAtDesc();

    long deleteByPlaceId(String placeId);
}
