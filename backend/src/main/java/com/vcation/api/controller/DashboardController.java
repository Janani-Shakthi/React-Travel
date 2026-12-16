package com.vcation.api.controller;

import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.TripService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {
    private final TripService trips;
    public DashboardController(TripService trips){this.trips=trips;}
    @GetMapping public Map<String,Object> summary(){
        var all=trips.list(CurrentUser.id());
        long places=all.stream().filter(t->"COMPLETED".equals(t.status())).map(t->t.destination()).distinct().count();
        long days=all.stream().filter(t->"COMPLETED".equals(t.status())).mapToLong(TripService.TripView::days).sum();
        return Map.of("trips",all.size(),"placesExplored",places,"travelDays",days,
                "upcomingTrips",all.stream().filter(t->"UPCOMING".equals(t.status())).count());
    }
}
