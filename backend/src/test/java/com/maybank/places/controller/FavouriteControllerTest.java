package com.maybank.places.controller;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.maybank.places.dto.FavouriteRequest;
import com.maybank.places.dto.FavouriteResponse;
import com.maybank.places.exception.FavouriteNotFoundException;
import com.maybank.places.exception.GlobalExceptionHandler;
import com.maybank.places.service.FavouriteService;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class FavouriteControllerTest {

    private static final String BODY =
            "{\"placeId\":\"abc\",\"name\":\"KLCC\",\"address\":\"Kuala Lumpur\",\"lat\":3.15,\"lng\":101.71}";

    private final FavouriteService service = Mockito.mock(FavouriteService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.standaloneSetup(new FavouriteController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private static FavouriteResponse response() {
        return new FavouriteResponse("abc", "KLCC", "Kuala Lumpur", 3.15, 101.71, Instant.parse("2026-11-29T00:00:00Z"));
    }

    @Test
    void listReturnsFavourites() throws Exception {
        when(service.list()).thenReturn(List.of(response()));

        mvc.perform(get("/api/favourites"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].placeId").value("abc"));
    }

    @Test
    void postReturns201ForNewFavourite() throws Exception {
        when(service.add(Mockito.any(FavouriteRequest.class)))
                .thenReturn(new FavouriteService.AddResult(response(), true));

        mvc.perform(post("/api/favourites").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("KLCC"));
    }

    @Test
    void postReturns200WhenAlreadyFavourite() throws Exception {
        when(service.add(Mockito.any(FavouriteRequest.class)))
                .thenReturn(new FavouriteService.AddResult(response(), false));

        mvc.perform(post("/api/favourites").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isOk());
    }

    @Test
    void postRejectsInvalidBody() throws Exception {
        String bad = "{\"placeId\":\"\",\"name\":\"KLCC\",\"address\":\"KL\",\"lat\":999,\"lng\":101.71}";

        mvc.perform(post("/api/favourites").contentType(MediaType.APPLICATION_JSON).content(bad))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors").isArray());
    }

    @Test
    void deleteReturns204() throws Exception {
        mvc.perform(delete("/api/favourites/abc")).andExpect(status().isNoContent());
    }

    @Test
    void deleteReturns404WhenMissing() throws Exception {
        doThrow(new FavouriteNotFoundException("nope")).when(service).remove("nope");

        mvc.perform(delete("/api/favourites/nope")).andExpect(status().isNotFound());
    }
}
