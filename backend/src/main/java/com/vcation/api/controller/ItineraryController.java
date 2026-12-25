package com.vcation.api.controller;

import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.ItineraryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/trips/{tripId}/itineraries")
public class ItineraryController {
    private final ItineraryService itineraries;
    public ItineraryController(ItineraryService itineraries) { this.itineraries=itineraries; }

    @GetMapping
    public List<ItineraryService.ItineraryView> list(@PathVariable UUID tripId) {
        return itineraries.list(CurrentUser.id(),tripId);
    }

    @PostMapping("/generate-preview")
    public ItineraryService.GenerationDraft preview(@PathVariable UUID tripId,
            @RequestBody(required=false) GenerateRequest body) {
        return itineraries.preview(CurrentUser.id(),tripId,body==null?null:body.title());
    }

    @PostMapping("/generate")
    public ItineraryService.ItineraryView generate(@PathVariable UUID tripId,
            @RequestBody(required=false) GenerateRequest body) {
        return itineraries.generate(CurrentUser.id(),tripId,body==null?null:body.title());
    }

    @PostMapping
    public ItineraryService.ItineraryView save(@PathVariable UUID tripId,@Valid @RequestBody SaveRequest body) {
        return itineraries.save(CurrentUser.id(),tripId,body.title(),body.content());
    }

    @PutMapping("/{versionId}")
    public ItineraryService.ItineraryView update(@PathVariable UUID tripId,@PathVariable UUID versionId,@Valid @RequestBody SaveRequest body) {
        return itineraries.update(CurrentUser.id(),tripId,versionId,body.title(),body.content());
    }

    @GetMapping("/{versionId}")
    public ItineraryService.ItineraryView get(@PathVariable UUID tripId,@PathVariable UUID versionId) {
        return itineraries.get(CurrentUser.id(),tripId,versionId);
    }

    @PostMapping("/{versionId}/activate")
    public ItineraryService.ItineraryView activate(@PathVariable UUID tripId,@PathVariable UUID versionId) {
        return itineraries.activate(CurrentUser.id(),tripId,versionId);
    }

    @DeleteMapping("/{versionId}")
    public void delete(@PathVariable UUID tripId,@PathVariable UUID versionId) {
        itineraries.delete(CurrentUser.id(),tripId,versionId);
    }

    public record GenerateRequest(String title) {}
    public record SaveRequest(@Size(max=140) String title,@NotBlank String content) {}
}
