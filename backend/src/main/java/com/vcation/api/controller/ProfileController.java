package com.vcation.api.controller;

import com.vcation.api.entity.UserAccount;
import com.vcation.api.repository.*;
import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/profile")
public class ProfileController {
    private final UserRepository users; private final TripRepository trips; private final ExpenseRepository expenses;
    private final ItineraryVersionRepository itineraries; private final SavedPlaceRepository places; private final AuthService auth; private final PasswordResetTokenRepository resetTokens;
    public ProfileController(UserRepository users,TripRepository trips,ExpenseRepository expenses,ItineraryVersionRepository itineraries,SavedPlaceRepository places,AuthService auth,PasswordResetTokenRepository resetTokens){
        this.users=users;this.trips=trips;this.expenses=expenses;this.itineraries=itineraries;this.places=places;this.auth=auth;this.resetTokens=resetTokens;
    }
    @GetMapping public ProfileView get(){return view(user());}
    @PutMapping public ProfileView update(@Valid @RequestBody ProfileRequest body){
        UserAccount account=user();account.setDisplayName(body.name());account.setAvatarUrl(body.avatarUrl());
        account.setTravelPreferences(body.travelPreferences()==null?"{}":body.travelPreferences());
        return view(users.save(account));
    }
    @PostMapping("/password") public void changePassword(@Valid @RequestBody PasswordChangeRequest body){
        auth.changePassword(CurrentUser.id(),body.currentPassword(),body.newPassword());
    }
    @DeleteMapping @Transactional public void deleteAccount(){
        UUID id=CurrentUser.id();
        resetTokens.deleteByUser_Id(id);
        for(var trip:trips.findByUser_IdOrderByCreatedAtDesc(id)){expenses.deleteByTrip_Id(trip.getId());itineraries.deleteByTrip_Id(trip.getId());}
        trips.deleteByUser_Id(id);places.deleteByUser_Id(id);users.deleteById(id);
    }
    private UserAccount user(){return users.findById(CurrentUser.id()).orElseThrow();}
    private ProfileView view(UserAccount u){return new ProfileView(u.getId(),u.getDisplayName(),u.getEmail(),u.getAvatarUrl(),u.getTravelPreferences());}
    public record ProfileRequest(@NotBlank @Size(max=120) String name,@Size(max=500) String avatarUrl,String travelPreferences){}
    public record PasswordChangeRequest(@NotBlank @Size(max=72) String currentPassword,@NotBlank @Size(min=8,max=72) String newPassword){}
    public record ProfileView(UUID id,String name,String email,String avatarUrl,String travelPreferences){}
}
