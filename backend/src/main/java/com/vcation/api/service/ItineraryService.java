package com.vcation.api.service;

import com.vcation.api.entity.ItineraryVersion;
import com.vcation.api.repository.ItineraryVersionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ItineraryService {
    private final ItineraryVersionRepository versions;
    private final TripService trips;
    private static final List<String> MORNING = List.of("Explore the historic centre", "Visit a local landmark", "Take a neighbourhood walking tour", "Discover a local market");
    private static final List<String> AFTERNOON = List.of("Try a regional lunch spot", "Visit a museum or cultural space", "Explore a scenic viewpoint", "Take a relaxed local experience");
    private static final List<String> EVENING = List.of("Watch the sunset at a scenic spot", "Explore the evening food scene", "Take a waterfront walk", "Enjoy a quiet evening");

    public ItineraryService(ItineraryVersionRepository versions, TripService trips) { this.versions=versions; this.trips=trips; }

    public List<ItineraryView> list(UUID userId, UUID tripId) {
        trips.owned(userId,tripId);
        return versions.findByTrip_IdAndTrip_User_IdOrderByVersionNumberDesc(tripId,userId).stream().map(this::view).toList();
    }
    public ItineraryView get(UUID userId, UUID tripId, UUID versionId) {
        trips.owned(userId,tripId);
        return view(versions.findByIdAndTrip_IdAndTrip_User_Id(versionId,tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary version not found.")));
    }

    @Transactional
    public ItineraryView generate(UUID userId, UUID tripId, String title) {
        var trip=trips.owned(userId,tripId);
        int version=versions.findTopByTrip_IdOrderByVersionNumberDesc(tripId).map(v->v.getVersionNumber()+1).orElse(1);
        long dayCount=Math.max(1,Math.min(30,ChronoUnit.DAYS.between(trip.getStartDate(),trip.getEndDate())+1));
        StringBuilder json=new StringBuilder("{\"source\":\"Rule-based starter itinerary\",\"destination\":\"").append(escape(trip.getDestination())).append("\",\"days\":[");
        for(int i=0;i<dayCount;i++) {
            if(i>0) json.append(',');
            LocalDate date=trip.getStartDate().plusDays(i);
            json.append("{\"day\":").append(i+1).append(",\"date\":\"").append(date).append("\",\"activities\":[");
            appendActivity(json,"Morning",MORNING.get(i%MORNING.size()),"Start gently and leave room to explore.");
            json.append(',');
            appendActivity(json,"Afternoon",AFTERNOON.get((i+1)%AFTERNOON.size()),"Enjoy a local meal and one main activity.");
            json.append(',');
            appendActivity(json,"Evening",EVENING.get((i+2)%EVENING.size()),"Keep this part flexible for your own discoveries.");
            json.append("]}");
        }
        json.append("]}");
        versions.findByTrip_IdAndActiveTrue(tripId).forEach(v->v.setActive(false));
        String safeTitle=title==null||title.isBlank()?"Itinerary v"+version:title.trim();
        return view(versions.save(new ItineraryVersion(trip,version,safeTitle,json.toString(),true)));
    }

    @Transactional
    public ItineraryView save(UUID userId, UUID tripId, String title, String content) {
        var trip=trips.owned(userId,tripId);
        if(content==null||!content.trim().startsWith("{")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Itinerary must be valid JSON object content.");
        int version=versions.findTopByTrip_IdOrderByVersionNumberDesc(tripId).map(v->v.getVersionNumber()+1).orElse(1);
        versions.findByTrip_IdAndActiveTrue(tripId).forEach(v->v.setActive(false));
        return view(versions.save(new ItineraryVersion(trip,version,title==null||title.isBlank()?"Itinerary v"+version:title.trim(),content,true)));
    }

    @Transactional
    public ItineraryView activate(UUID userId, UUID tripId, UUID versionId) {
        trips.owned(userId,tripId);
        var selected=versions.findByIdAndTrip_IdAndTrip_User_Id(versionId,tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary version not found."));
        versions.findByTrip_IdAndActiveTrue(tripId).forEach(v->v.setActive(false));
        selected.setActive(true);
        return view(versions.save(selected));
    }

    @Transactional
    public void delete(UUID userId, UUID tripId, UUID versionId) {
        trips.owned(userId,tripId);
        var selected=versions.findByIdAndTrip_IdAndTrip_User_Id(versionId,tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary version not found."));
        versions.delete(selected);
    }

    private void appendActivity(StringBuilder json,String time,String title,String note) {
        json.append("{\"time\":\"").append(escape(time)).append("\",\"title\":\"").append(escape(title))
            .append("\",\"detail\":\"").append(escape(note)).append("\",\"verification\":\"Suggested idea — check current opening hours and availability.\"}");
    }
    private String escape(String value) { return value.replace("\\","\\\\").replace("\"","\\\"").replace("\n","\\n").replace("\r","\\r"); }
    private ItineraryView view(ItineraryVersion v) { return new ItineraryView(v.getId(),v.getTrip().getId(),v.getVersionNumber(),v.getTitle(),v.getContent(),v.isActive(),v.getCreatedAt()); }
    public record ItineraryView(UUID id,UUID tripId,int versionNumber,String title,String content,boolean active,java.time.Instant createdAt) {}
}
