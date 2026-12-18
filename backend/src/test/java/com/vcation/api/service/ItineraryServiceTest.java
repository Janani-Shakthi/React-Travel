package com.vcation.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vcation.api.entity.Trip;
import com.vcation.api.repository.ItineraryVersionRepository;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ItineraryServiceTest {
    @Test
    void previewReturnsRuleBasedDraftWithoutPersistingAVersion() throws Exception {
        UUID userId=UUID.randomUUID();
        UUID tripId=UUID.randomUUID();
        Trip trip=mock(Trip.class);
        when(trip.getDestination()).thenReturn("Kyoto");
        when(trip.getStartDate()).thenReturn(LocalDate.of(2027,4,1));
        when(trip.getEndDate()).thenReturn(LocalDate.of(2027,4,2));
        when(trip.getTravellers()).thenReturn(2);
        when(trip.getTripType()).thenReturn("LEISURE");

        TripService tripService=mock(TripService.class);
        when(tripService.owned(userId,tripId)).thenReturn(trip);
        ItineraryVersionRepository versions=mock(ItineraryVersionRepository.class);
        OpenAiItineraryGenerator ai=mock(OpenAiItineraryGenerator.class);
        when(ai.generate(trip)).thenReturn(Optional.empty());

        ItineraryService service=new ItineraryService(versions,tripService,new ObjectMapper(),ai);
        var draft=service.preview(userId,tripId,null);
        JsonNode content=new ObjectMapper().readTree(draft.content());

        assertEquals("A thoughtful plan for Kyoto",draft.title());
        assertEquals("Rule-based starter itinerary",content.path("source").asText());
        assertEquals("Kyoto",content.path("destination").asText());
        assertEquals(2,content.path("days").size());
        assertEquals(3,content.path("days").get(0).path("activities").size());
        verify(versions,never()).save(any());
        verifyNoInteractions(versions);
    }
}
