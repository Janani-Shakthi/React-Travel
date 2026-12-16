package com.vcation.api.entity;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity
@Table(name="users", uniqueConstraints=@UniqueConstraint(name="uk_users_email", columnNames="email"))
public class UserAccount {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @Column(nullable=false,length=120) private String displayName;
    @Column(nullable=false,length=190) private String email;
    @Column(nullable=false,length=100) private String passwordHash;
    @Column(length=500) private String avatarUrl;
    @Lob @Column(columnDefinition="LONGTEXT") private String travelPreferences = "{}";
    @Column(nullable=false,updatable=false) private Instant createdAt = Instant.now();
    protected UserAccount() {}
    public UserAccount(String displayName,String email,String passwordHash) {
        this.displayName=displayName.trim(); this.email=email.toLowerCase().trim(); this.passwordHash=passwordHash;
    }
    public UUID getId(){return id;} public String getDisplayName(){return displayName;}
    public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;}
    public String getAvatarUrl(){return avatarUrl;} public String getTravelPreferences(){return travelPreferences==null?"{}":travelPreferences;}
    public Instant getCreatedAt(){return createdAt;}
    public void setDisplayName(String value){displayName=value.trim();}
    public void setPasswordHash(String value){passwordHash=value;}
    public void setAvatarUrl(String value){avatarUrl=value;}
    public void setTravelPreferences(String value){travelPreferences=value;}
}
