package com.vcation.api.entity;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="saved_places")
public class SavedPlace {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private UserAccount user;
    @Column(nullable=false,length=140) private String name;
    @Column(length=120) private String country;
    @Column(nullable=false,length=40) private String category;
    @Column(length=500) private String note;
    @Column(length=600) private String imageUrl;
    @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
    protected SavedPlace() {}
    public SavedPlace(UserAccount user,String name,String country,String category,String note,String imageUrl) {
        this.user=user; this.name=name; this.country=country; this.category=category; this.note=note; this.imageUrl=imageUrl;
    }
    public UUID getId(){return id;} public UserAccount getUser(){return user;} public String getName(){return name;}
    public String getCountry(){return country;} public String getCategory(){return category;} public String getNote(){return note;}
    public String getImageUrl(){return imageUrl;} public Instant getCreatedAt(){return createdAt;}
}
