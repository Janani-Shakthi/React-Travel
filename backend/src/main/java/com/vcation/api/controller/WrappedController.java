package com.vcation.api.controller;

import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.TripService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/wrapped")
public class WrappedController {
    private final TripService trips;
    public WrappedController(TripService trips){this.trips=trips;}
    @GetMapping("/{year}") public WrappedView recap(@PathVariable int year){
        if(year<2000||year>2100)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid recap year.");
        var completed=trips.list(CurrentUser.id()).stream().filter(t->"COMPLETED".equals(t.status())&&t.startDate().getYear()==year).toList();
        long days=completed.stream().mapToLong(TripService.TripView::days).sum();
        List<String> destinations=completed.stream().map(TripService.TripView::destination).distinct().toList();
        return new WrappedView(year,completed.size(),destinations.size(),days,destinations,completed);
    }
    public record WrappedView(int year,int completedTrips,int placesVisited,long travelDays,List<String> destinations,List<TripService.TripView> trips){}
}
