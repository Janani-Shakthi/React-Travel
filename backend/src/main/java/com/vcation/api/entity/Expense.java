package com.vcation.api.entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
@Entity @Table(name="expenses")
public class Expense {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="trip_id",nullable=false) private Trip trip;
    @Column(nullable=false,length=60) private String category;
    @Column(nullable=false,length=180) private String description;
    @Column(nullable=false,precision=14,scale=2) private BigDecimal amount;
    @Column(nullable=false,length=3) private String currency;
    @Column(nullable=false) private LocalDate expenseDate;
    protected Expense() {}
    public Expense(Trip trip,String category,String description,BigDecimal amount,String currency,LocalDate date) {
        this.trip=trip; this.category=category; this.description=description; this.amount=amount; this.currency=currency; this.expenseDate=date;
    }
    public UUID getId(){return id;} public Trip getTrip(){return trip;} public String getCategory(){return category;}
    public String getDescription(){return description;} public BigDecimal getAmount(){return amount;} public String getCurrency(){return currency;}
    public LocalDate getExpenseDate(){return expenseDate;}
    public void update(String category,String description,BigDecimal amount,LocalDate date) {
        this.category=category; this.description=description; this.amount=amount; this.expenseDate=date;
    }
}
