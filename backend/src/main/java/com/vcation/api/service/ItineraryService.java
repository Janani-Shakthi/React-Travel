package com.vcation.api.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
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
    private final ObjectMapper mapper;
    private final OpenAiItineraryGenerator aiGenerator;

    private static final List<String> MORNING = List.of("Explore the historic centre", "Visit a local landmark", "Take a neighbourhood walking tour", "Discover a local market");
    private static final List<String> AFTERNOON = List.of("Try a regional lunch spot", "Visit a museum or cultural space", "Explore a scenic viewpoint", "Take a relaxed local experience");
    private static final List<String> EVENING = List.of("Watch the sunset at a scenic spot", "Explore the evening food scene", "Take a waterfront walk", "Enjoy a quiet evening");

    public ItineraryService(ItineraryVersionRepository versions, TripService trips, ObjectMapper mapper,
                            OpenAiItineraryGenerator aiGenerator) {
        this.versions=versions; this.trips=trips; this.mapper=mapper; this.aiGenerator=aiGenerator;
    }

    public List<ItineraryView> list(UUID userId, UUID tripId) {
        trips.owned(userId,tripId);
        return versions.findByTrip_IdAndTrip_User_IdOrderByVersionNumberDesc(tripId,userId).stream().map(this::view).toList();
    }

    public ItineraryView get(UUID userId, UUID tripId, UUID versionId) {
        trips.owned(userId,tripId);
        return view(versions.findByIdAndTrip_IdAndTrip_User_Id(versionId,tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary version not found.")));
    }

    public GenerationDraft preview(UUID userId, UUID tripId, String title) {
        var trip=trips.owned(userId,tripId);
        String fallback=fallbackContent(trip.getDestination(),trip.getStartDate(),trip.getEndDate());
        String content=aiGenerator.generate(trip).orElse(fallback);
        try {
            validateContent(content);
            JsonNode generated=mapper.readTree(content);
            long expectedDays=Math.max(1,Math.min(30,ChronoUnit.DAYS.between(trip.getStartDate(),trip.getEndDate())+1));
            if(generated.path("days").size()!=expectedDays) content=fallback;
        } catch(Exception invalidAiOutput) {
            content=fallback;
        }
        String source;
        try { source=mapper.readTree(content).path("source").asText("Rule-based starter itinerary"); }
        catch(Exception ignored) { source="Rule-based starter itinerary"; }
        String safeTitle=title==null||title.isBlank()?"A thoughtful plan for "+trip.getDestination():title.trim();
        return new GenerationDraft(safeTitle,content,source);
    }

    @Transactional
    public ItineraryView generate(UUID userId, UUID tripId, String title) {
        GenerationDraft draft=preview(userId,tripId,title);
        return save(userId,tripId,draft.title(),draft.content());
    }

    @Transactional
    public ItineraryView save(UUID userId, UUID tripId, String title, String content) {
        var trip=trips.owned(userId,tripId);
        validateContent(content);
        int version=versions.findTopByTrip_IdOrderByVersionNumberDesc(tripId).map(v->v.getVersionNumber()+1).orElse(1);
        versions.findByTrip_IdAndActiveTrue(tripId).forEach(v->v.setActive(false));
        String safeTitle=title==null||title.isBlank()?"Itinerary v"+version:title.trim();
        return view(versions.save(new ItineraryVersion(trip,version,safeTitle,content,true)));
    }

    @Transactional
    public ItineraryView update(UUID userId, UUID tripId, UUID versionId, String title, String content) {
        trips.owned(userId,tripId);
        ItineraryVersion selected=versions.findByIdAndTrip_IdAndTrip_User_Id(versionId,tripId,userId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary version not found."));
        validateContent(content);
        String safeTitle=title==null||title.isBlank()?selected.getTitle():title.trim();
        selected.update(safeTitle,content);
        return view(versions.save(selected));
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
        if(selected.isActive()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Choose another version before deleting the active itinerary.");
        versions.delete(selected);
    }

    private String fallbackContent(String destination,LocalDate start,LocalDate end) {
        try {
            ObjectNode root=mapper.createObjectNode();
            root.put("source","Rule-based starter itinerary");
            root.put("destination",destination);
            ArrayNode dayNodes=root.putArray("days");
            long count=Math.max(1,Math.min(30,ChronoUnit.DAYS.between(start,end)+1));
            for(int i=0;i<count;i++) {
                ObjectNode day=dayNodes.addObject();
                day.put("day",i+1);
                day.put("date",start.plusDays(i).toString());
                ArrayNode activities=day.putArray("activities");
                addActivity(activities,"Morning",MORNING.get(i%MORNING.size()),"Start gently and leave room to explore.");
                addActivity(activities,"Afternoon",AFTERNOON.get((i+1)%AFTERNOON.size()),"Enjoy a local meal and one main activity.");
                addActivity(activities,"Evening",EVENING.get((i+2)%EVENING.size()),"Keep this part flexible for your own discoveries.");
            }
            return mapper.writeValueAsString(root);
        } catch(Exception ex) {
            throw new IllegalStateException("Could not create itinerary preview.",ex);
        }
    }

    private void addActivity(ArrayNode activities,String time,String title,String detail) {
        ObjectNode activity=activities.addObject();
        activity.put("time",time);
        activity.put("title",title);
        activity.put("detail",detail);
        activity.put("verification","Suggestion only — verify current opening hours, prices and availability.");
    }

    private void validateContent(String content) {
        if(content==null||content.length()>500_000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Itinerary content is missing or too large.");
        try {
            JsonNode root=mapper.readTree(content);
            JsonNode days=root.path("days");
            if(!root.isObject()||!days.isArray()||days.isEmpty()||days.size()>30)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Itinerary must contain between 1 and 30 days.");
            for(JsonNode day:days) {
                if(!day.path("date").isTextual()||!day.path("activities").isArray()||day.path("activities").isEmpty()||day.path("activities").size()>6)
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Each itinerary day needs a valid date and between 1 and 6 activities.");
                LocalDate.parse(day.path("date").asText());
                for(JsonNode activity:day.path("activities")) {
                    if(!activity.path("time").isTextual()||!activity.path("title").isTextual()||activity.path("title").asText().isBlank()
                            ||!activity.path("detail").isTextual())
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Each itinerary activity needs a time, title and notes.");
                }
            }
        } catch(ResponseStatusException ex) {
            throw ex;
        } catch(Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Itinerary content must be valid JSON.",ex);
        }
    }

    private ItineraryView view(ItineraryVersion v) {
        return new ItineraryView(v.getId(),v.getTrip().getId(),v.getVersionNumber(),v.getTitle(),v.getContent(),v.isActive(),v.getCreatedAt());
    }

    public record GenerationDraft(String title,String content,String source) {}
    public record ItineraryView(UUID id,UUID tripId,int versionNumber,String title,String content,boolean active,java.time.Instant createdAt) {}
}
