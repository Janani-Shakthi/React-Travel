package com.vcation.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vcation.api.entity.Trip;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.*;

@Service
public class OpenAiItineraryGenerator {
    private static final Logger log=LoggerFactory.getLogger(OpenAiItineraryGenerator.class);
    private final boolean enabled;
    private final String apiKey;
    private final String model;
    private final ObjectMapper mapper;
    private final RestClient client;

    public OpenAiItineraryGenerator(
            @Value("${vcation.ai.enabled:false}") boolean enabled,
            @Value("${vcation.ai.api-key:}") String apiKey,
            @Value("${vcation.ai.model:gpt-6-luna}") String model,
            ObjectMapper mapper) {
        this.enabled=enabled;
        this.apiKey=apiKey;
        this.model=model;
        this.mapper=mapper;
        this.client=RestClient.builder().baseUrl("https://api.openai.com/v1").build();
    }

    public Optional<String> generate(Trip trip) {
        if(!enabled||apiKey==null||apiKey.isBlank()) return Optional.empty();
        try {
            Map<String,Object> schema=Map.of(
                "type","object",
                "additionalProperties",false,
                "required",List.of("source","destination","days"),
                "properties",Map.of(
                    "source",Map.of("type","string"),
                    "destination",Map.of("type","string"),
                    "days",Map.of("type","array","minItems",1,"maxItems",30,"items",Map.of(
                        "type","object","additionalProperties",false,
                        "required",List.of("day","date","activities"),
                        "properties",Map.of(
                            "day",Map.of("type","integer"),
                            "date",Map.of("type","string"),
                            "activities",Map.of("type","array","minItems",1,"maxItems",6,"items",Map.of(
                                "type","object","additionalProperties",false,
                                "required",List.of("time","title","detail","verification"),
                                "properties",Map.of(
                                    "time",Map.of("type","string","enum",List.of("Morning","Afternoon","Evening")),
                                    "title",Map.of("type","string"),
                                    "detail",Map.of("type","string"),
                                    "verification",Map.of("type","string")
                                )
                            ))
                        )
                    ))
                )
            );
            String interests="none specified";
            try {
                JsonNode interestValues=mapper.readTree(trip.getInterestsJson());
                if(interestValues.isArray()) interests=interestValues.toString();
            } catch(Exception ignored) { }
            String prompt="Create a practical "+(trip.getEndDate().toEpochDay()-trip.getStartDate().toEpochDay()+1)+" day itinerary for "+trip.getDestination()+". "
                +"Dates: "+trip.getStartDate()+" through "+trip.getEndDate()+". Travellers: "+trip.getTravellers()+". Trip style: "+trip.getTripType()+". "
                +"Starting location: "+(trip.getStartingLocation()==null?"not supplied":trip.getStartingLocation())+". Interests: "+interests+". "
                +"Build 2 to 4 flexible activities each day, grouped into Morning, Afternoon and Evening. "
                +"Do not claim current opening hours, ticket prices, reservations, safety conditions, or live availability. "
                +"Do not invent specific venues if you are unsure. Use general place/experience descriptions and say users must verify details. "
                +"Return only the requested itinerary JSON. The source must be AI-assisted itinerary.";
            Map<String,Object> format=Map.of("type","json_schema","name","vcation_itinerary","strict",true,"schema",schema);
            Map<String,Object> request=Map.of(
                "model",model,
                "store",false,
                "max_output_tokens",5000,
                "input",List.of(
                    Map.of("role","system","content","You are a careful travel itinerary assistant. Create useful flexible plans without pretending to have live travel data."),
                    Map.of("role","user","content",prompt)
                ),
                "text",Map.of("format",format)
            );
            JsonNode response=client.post().uri("/responses")
                .header("Authorization","Bearer "+apiKey)
                .body(request)
                .retrieve()
                .body(JsonNode.class);
            String output=extractText(response);
            JsonNode parsed=mapper.readTree(output);
            if(!parsed.isObject()||!parsed.path("days").isArray()||parsed.path("days").isEmpty()) {
                log.warn("AI itinerary returned an unexpected structure; using the rule-based fallback.");
                return Optional.empty();
            }
            ((com.fasterxml.jackson.databind.node.ObjectNode)parsed).put("source","AI-assisted itinerary");
            return Optional.of(mapper.writeValueAsString(parsed));
        } catch(Exception ex) {
            log.warn("AI itinerary generation unavailable; using the rule-based fallback. Cause: {}",ex.getClass().getSimpleName());
            return Optional.empty();
        }
    }

    private String extractText(JsonNode response) {
        if(response==null) throw new IllegalStateException("The AI provider returned an empty response.");
        JsonNode direct=response.path("output_text");
        if(direct.isTextual()&&!direct.asText().isBlank()) return direct.asText();
        for(JsonNode item:response.path("output")) {
            for(JsonNode part:item.path("content")) {
                if("output_text".equals(part.path("type").asText())&&part.path("text").isTextual()) return part.path("text").asText();
            }
        }
        throw new IllegalStateException("The AI provider did not return itinerary text.");
    }
}
