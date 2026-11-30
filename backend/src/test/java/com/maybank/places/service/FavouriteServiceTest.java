package com.maybank.places.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.maybank.places.dto.FavouriteRequest;
import com.maybank.places.entity.FavouritePlace;
import com.maybank.places.exception.FavouriteNotFoundException;
import com.maybank.places.repository.FavouritePlaceRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

@ExtendWith(MockitoExtension.class)
class FavouriteServiceTest {

    private static final FavouriteRequest REQ =
            new FavouriteRequest("abc", "KLCC", "Kuala Lumpur", 3.15, 101.71);

    @Mock
    FavouritePlaceRepository repository;

    @InjectMocks
    FavouriteService service;

    private static FavouritePlace entity() {
        return new FavouritePlace("abc", "KLCC", "Kuala Lumpur", 3.15, 101.71);
    }

    @Test
    void addsNewFavourite() {
        when(repository.findByPlaceId("abc")).thenReturn(Optional.empty());
        when(repository.saveAndFlush(any(FavouritePlace.class))).thenReturn(entity());

        var result = service.add(REQ);

        assertThat(result.created()).isTrue();
        assertThat(result.favourite().placeId()).isEqualTo("abc");
    }

    @Test
    void addingAnExistingFavouriteIsIdempotent() {
        when(repository.findByPlaceId("abc")).thenReturn(Optional.of(entity()));

        var result = service.add(REQ);

        assertThat(result.created()).isFalse();
        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void concurrentDuplicateReturnsTheWinningRow() {
        when(repository.findByPlaceId("abc")).thenReturn(Optional.empty(), Optional.of(entity()));
        when(repository.saveAndFlush(any(FavouritePlace.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate key"));

        var result = service.add(REQ);

        assertThat(result.created()).isFalse();
    }

    @Test
    void removeThrowsWhenNothingDeleted() {
        when(repository.deleteByPlaceId("missing")).thenReturn(0L);

        assertThatThrownBy(() -> service.remove("missing")).isInstanceOf(FavouriteNotFoundException.class);
    }

    @Test
    void removeSucceedsWhenRowDeleted() {
        when(repository.deleteByPlaceId("abc")).thenReturn(1L);

        service.remove("abc");

        verify(repository).deleteByPlaceId("abc");
    }
}
