package com.maybank.places.controller;

import com.maybank.places.dto.FavouriteRequest;
import com.maybank.places.dto.FavouriteResponse;
import com.maybank.places.service.FavouriteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/favourites")
public class FavouriteController {

    private final FavouriteService service;

    public FavouriteController(FavouriteService service) {
        this.service = service;
    }

    @GetMapping
    public List<FavouriteResponse> list() {
        return service.list();
    }

    @PostMapping
    public ResponseEntity<FavouriteResponse> add(@Valid @RequestBody FavouriteRequest request) {
        var result = service.add(request);
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK)
                .body(result.favourite());
    }

    @DeleteMapping("/{placeId}")
    public ResponseEntity<Void> remove(@PathVariable String placeId) {
        service.remove(placeId);
        return ResponseEntity.noContent().build();
    }
}
