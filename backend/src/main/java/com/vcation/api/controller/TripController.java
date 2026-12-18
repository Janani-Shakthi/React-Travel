package com.vcation.api.controller;

import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.TripService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/trips")
public class TripController {
    private final TripService trips;
    public TripController(TripService trips){this.trips=trips;}

    @GetMapping public List<TripService.TripView> list(){return trips.list(CurrentUser.id());}
    @PostMapping public TripService.TripView create(@Valid @RequestBody TripRequest body){return trips.create(CurrentUser.id(),body.toInput());}
    @GetMapping("/{tripId}") public TripService.TripView get(@PathVariable UUID tripId){return trips.get(CurrentUser.id(),tripId);}
    @PutMapping("/{tripId}") public TripService.TripView update(@PathVariable UUID tripId,@Valid @RequestBody TripRequest body){return trips.update(CurrentUser.id(),tripId,body.toInput());}
    @PostMapping("/{tripId}/complete") public TripService.TripView complete(@PathVariable UUID tripId){return trips.complete(CurrentUser.id(),tripId);}
    @PutMapping("/{tripId}/budget") public TripService.TripView budget(@PathVariable UUID tripId,@Valid @RequestBody BudgetRequest body){return trips.updateBudget(CurrentUser.id(),tripId,body.amount(),body.currency());}
    @DeleteMapping("/{tripId}") public void delete(@PathVariable UUID tripId){trips.delete(CurrentUser.id(),tripId);}

    public record TripRequest(@Size(max=120) String name,@NotBlank @Size(max=120) String destination,
                              @NotNull LocalDate startDate,@NotNull LocalDate endDate,@Min(1) @Max(30) int travellers,
                              String tripType,String startingLocation,@Size(max=2000) String interestsJson,
                              @DecimalMin("0.00") BigDecimal budgetAmount,String currency) {
        TripService.TripInput toInput(){return new TripService.TripInput(name,destination,startDate,endDate,travellers,
                tripType,startingLocation,interestsJson,budgetAmount,currency);}
    }
    public record BudgetRequest(@DecimalMin("0.00") BigDecimal amount,@NotBlank @Size(min=3,max=3) String currency){}
}
