package com.maybank.places.service;

import com.maybank.places.dto.FavouriteRequest;
import com.maybank.places.dto.FavouriteResponse;
import com.maybank.places.entity.FavouritePlace;
import com.maybank.places.exception.FavouriteNotFoundException;
import com.maybank.places.repository.FavouritePlaceRepository;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FavouriteService {

    public record AddResult(FavouriteResponse favourite, boolean created) {
    }

    private final FavouritePlaceRepository repository;

    public FavouriteService(FavouritePlaceRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<FavouriteResponse> list() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(FavouriteResponse::from).toList();
    }

    public AddResult add(FavouriteRequest req) {
        var existing = repository.findByPlaceId(req.placeId());
        if (existing.isPresent()) {
            return new AddResult(FavouriteResponse.from(existing.get()), false);
        }
        try {
            var saved = repository.saveAndFlush(
                    new FavouritePlace(req.placeId(), req.name(), req.address(), req.lat(), req.lng()));
            return new AddResult(FavouriteResponse.from(saved), true);
        } catch (DataIntegrityViolationException race) {
            var winner = repository.findByPlaceId(req.placeId()).orElseThrow(() -> race);
            return new AddResult(FavouriteResponse.from(winner), false);
        }
    }

    @Transactional
    public void remove(String placeId) {
        if (repository.deleteByPlaceId(placeId) == 0) {
            throw new FavouriteNotFoundException(placeId);
        }
    }
}
