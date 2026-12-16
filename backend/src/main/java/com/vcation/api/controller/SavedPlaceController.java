package com.vcation.api.controller;

import com.vcation.api.entity.SavedPlace;
import com.vcation.api.repository.SavedPlaceRepository;
import com.vcation.api.repository.UserRepository;
import com.vcation.api.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/saved-places")
public class SavedPlaceController {
    private final SavedPlaceRepository places; private final UserRepository users;
    public SavedPlaceController(SavedPlaceRepository places,UserRepository users){this.places=places;this.users=users;}
    @GetMapping public List<PlaceView> list(){return places.findByUser_IdOrderByCreatedAtDesc(CurrentUser.id()).stream().map(PlaceView::from).toList();}
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public PlaceView create(@Valid @RequestBody PlaceRequest body){
        var user=users.findById(CurrentUser.id()).orElseThrow();
        return PlaceView.from(places.save(new SavedPlace(user,body.name(),body.country(),body.category(),body.note(),body.imageUrl())));
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable UUID id){
        SavedPlace place=places.findByIdAndUser_Id(id,CurrentUser.id()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Saved place not found."));
        places.delete(place);
    }
    public record PlaceRequest(@NotBlank @Size(max=140) String name,String country,@NotBlank @Size(max=40) String category,String note,String imageUrl){}
    public record PlaceView(UUID id,String name,String country,String category,String note,String imageUrl,java.time.Instant createdAt){
        static PlaceView from(SavedPlace p){return new PlaceView(p.getId(),p.getName(),p.getCountry(),p.getCategory(),p.getNote(),p.getImageUrl(),p.getCreatedAt());}
    }
}
