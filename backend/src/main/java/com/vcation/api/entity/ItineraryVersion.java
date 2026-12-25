package com.vcation.api.entity;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="itinerary_versions")
public class ItineraryVersion {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="trip_id",nullable=false) private Trip trip;
    @Column(nullable=false) private int versionNumber;
    @Column(nullable=false,length=140) private String title;
    @Lob @Column(nullable=false,columnDefinition="LONGTEXT") private String content;
    @Column(nullable=false) private boolean active;
    @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
    protected ItineraryVersion() {}
    public ItineraryVersion(Trip trip,int version,String title,String content,boolean active) {
        this.trip=trip; this.versionNumber=version; this.title=title; this.content=content; this.active=active;
    }
    public UUID getId(){return id;} public Trip getTrip(){return trip;} public int getVersionNumber(){return versionNumber;}
    public String getTitle(){return title;} public String getContent(){return content;} public boolean isActive(){return active;}
    public Instant getCreatedAt(){return createdAt;} public void setActive(boolean value){active=value;}
    public void update(String title,String content){this.title=title;this.content=content;}
}
