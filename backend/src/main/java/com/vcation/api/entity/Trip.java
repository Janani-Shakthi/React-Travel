package com.vcation.api.entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity @Table(name="trips")
public class Trip {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id",nullable=false) private UserAccount user;
    @Column(nullable=false,length=120) private String name;
    @Column(nullable=false,length=120) private String destination;
    @Column(nullable=false) private LocalDate startDate;
    @Column(nullable=false) private LocalDate endDate;
    @Column(nullable=false) private int travellers=1;
    @Column(length=50) private String tripType="LEISURE";
    @Column(length=120) private String startingLocation;
    @Lob @Column(columnDefinition="LONGTEXT") private String interestsJson="[]";
    @Column(precision=14,scale=2) private BigDecimal budgetAmount;
    @Column(nullable=false,length=3) private String currency="INR";
    @Column(nullable=false,length=20) private String status="UPCOMING";
    @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();

    protected Trip() {}

    public Trip(UserAccount user,String name,String destination,LocalDate startDate,LocalDate endDate,int travellers,
                String tripType,String startingLocation,String interestsJson,BigDecimal budgetAmount,String currency) {
        this.user=user; this.destination=destination.trim(); this.name=name==null||name.isBlank()?this.destination+" trip":name.trim();
        this.startDate=startDate; this.endDate=endDate; this.travellers=travellers;
        this.tripType=tripType==null?"LEISURE":tripType.trim().toUpperCase();
        this.startingLocation=startingLocation; this.interestsJson=interestsJson==null||interestsJson.isBlank()?"[]":interestsJson;
        this.budgetAmount=budgetAmount; this.currency=currency==null||currency.isBlank()?"INR":currency.toUpperCase();
    }

    public UUID getId(){return id;} public UserAccount getUser(){return user;} public String getName(){return name;}
    public String getDestination(){return destination;} public LocalDate getStartDate(){return startDate;} public LocalDate getEndDate(){return endDate;}
    public int getTravellers(){return travellers;} public String getTripType(){return tripType;} public String getStartingLocation(){return startingLocation;}
    public String getInterestsJson(){return interestsJson==null?"[]":interestsJson;}
    public BigDecimal getBudgetAmount(){return budgetAmount;} public String getCurrency(){return currency;} public String getStatus(){return status;}
    public Instant getCreatedAt(){return createdAt;}
    public void setStatus(String value){status=value;} public void setName(String value){name=value;}
    public void setBudgetAmount(BigDecimal value){budgetAmount=value;}
    public void setDetails(String destination,LocalDate start,LocalDate end,int travellers,String type,String startingLocation,
                           String interestsJson,BigDecimal budget,String currency) {
        this.destination=destination.trim(); this.startDate=start; this.endDate=end; this.travellers=travellers;
        this.tripType=type; this.startingLocation=startingLocation;
        this.interestsJson=interestsJson==null||interestsJson.isBlank()?"[]":interestsJson;
        this.budgetAmount=budget; this.currency=currency;
    }
}
