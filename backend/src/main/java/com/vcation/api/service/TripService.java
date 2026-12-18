package com.vcation.api.service;

import com.vcation.api.entity.Trip;
import com.vcation.api.entity.UserAccount;
import com.vcation.api.repository.ExpenseRepository;
import com.vcation.api.repository.ItineraryVersionRepository;
import com.vcation.api.repository.TripRepository;
import com.vcation.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class TripService {
    private final TripRepository trips;
    private final UserRepository users;
    private final ExpenseRepository expenses;
    private final ItineraryVersionRepository itineraries;

    public TripService(TripRepository trips, UserRepository users, ExpenseRepository expenses, ItineraryVersionRepository itineraries) {
        this.trips=trips; this.users=users; this.expenses=expenses; this.itineraries=itineraries;
    }

    public List<TripView> list(UUID userId) {
        return trips.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(this::view).toList();
    }
    public TripView get(UUID userId,UUID tripId) { return view(owned(userId,tripId)); }

    public TripView create(UUID userId,TripInput input) {
        validate(input.destination(),input.startDate(),input.endDate(),input.travellers());
        UserAccount user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Trip trip=new Trip(user,input.name(),input.destination(),input.startDate(),input.endDate(),input.travellers(),
                clean(input.tripType(),"LEISURE"),input.startingLocation(),cleanJson(input.interestsJson()),input.budgetAmount(),
                clean(input.currency(),"INR"));
        return view(trips.save(trip));
    }

    public TripView update(UUID userId,UUID tripId,TripInput input) {
        Trip existing=owned(userId,tripId);
        validate(input.destination(),input.startDate(),input.endDate(),input.travellers());
        String name=input.name()==null||input.name().isBlank()?input.destination().trim()+" trip":input.name().trim();
        existing.setName(name);
        existing.setDetails(input.destination(),input.startDate(),input.endDate(),input.travellers(),
                clean(input.tripType(),"LEISURE"),input.startingLocation(),cleanJson(input.interestsJson()),
                input.budgetAmount(),clean(input.currency(),existing.getCurrency()));
        return view(trips.save(existing));
    }

    public TripView complete(UUID userId,UUID tripId) {
        Trip trip=owned(userId,tripId); trip.setStatus("COMPLETED"); return view(trips.save(trip));
    }

    public TripView updateBudget(UUID userId,UUID tripId,BigDecimal amount,String currency) {
        Trip trip=owned(userId,tripId);
        if(amount!=null&&amount.signum()<0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Budget cannot be negative.");
        trip.setDetails(trip.getDestination(),trip.getStartDate(),trip.getEndDate(),trip.getTravellers(),
                trip.getTripType(),trip.getStartingLocation(),trip.getInterestsJson(),amount,clean(currency,trip.getCurrency()));
        return view(trips.save(trip));
    }

    @Transactional
    public void delete(UUID userId,UUID tripId) {
        Trip trip=owned(userId,tripId);
        expenses.deleteByTrip_Id(tripId);
        itineraries.deleteByTrip_Id(tripId);
        trips.delete(trip);
    }

    public Trip owned(UUID userId,UUID tripId) {
        return trips.findByIdAndUser_Id(tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found."));
    }

    private TripView view(Trip trip) {
        String status=trip.getStatus();
        if(!"COMPLETED".equals(status)) {
            LocalDate today=LocalDate.now();
            status=today.isBefore(trip.getStartDate())?"UPCOMING":today.isAfter(trip.getEndDate())?"PAST":"ONGOING";
        }
        return new TripView(trip.getId(),trip.getName(),trip.getDestination(),trip.getStartDate(),trip.getEndDate(),
                trip.getTravellers(),trip.getTripType(),trip.getStartingLocation(),trip.getInterestsJson(),
                trip.getBudgetAmount(),trip.getCurrency(),status,Math.max(1,ChronoUnit.DAYS.between(trip.getStartDate(),trip.getEndDate())+1));
    }

    private void validate(String destination,LocalDate start,LocalDate end,int travellers) {
        if(destination==null||destination.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a destination.");
        if(start==null||end==null||end.isBefore(start)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"End date must be on or after the start date.");
        if(travellers<1||travellers>30) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Travellers must be between 1 and 30.");
    }
    private String clean(String value,String fallback) { return value==null||value.isBlank()?fallback:value.trim().toUpperCase(); }
    private String cleanJson(String value) { return value==null||value.isBlank()?"[]":value; }

    public record TripInput(String name,String destination,LocalDate startDate,LocalDate endDate,int travellers,
                            String tripType,String startingLocation,String interestsJson,BigDecimal budgetAmount,String currency) {}
    public record TripView(UUID id,String name,String destination,LocalDate startDate,LocalDate endDate,int travellers,
                           String tripType,String startingLocation,String interestsJson,BigDecimal budgetAmount,String currency,
                           String status,long days) {}
}
