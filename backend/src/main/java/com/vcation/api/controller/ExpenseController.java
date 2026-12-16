package com.vcation.api.controller;

import com.vcation.api.entity.Expense;
import com.vcation.api.repository.ExpenseRepository;
import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.TripService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/trips/{tripId}/expenses")
public class ExpenseController {
    private final ExpenseRepository expenses; private final TripService trips;
    public ExpenseController(ExpenseRepository expenses,TripService trips) { this.expenses=expenses; this.trips=trips; }
    @GetMapping public List<ExpenseView> list(@PathVariable UUID tripId) {
        UUID user=CurrentUser.id(); trips.owned(user,tripId);
        return expenses.findByTrip_IdAndTrip_User_IdOrderByExpenseDateDesc(tripId,user).stream().map(ExpenseView::from).toList();
    }
    @GetMapping("/summary") public BudgetSummary summary(@PathVariable UUID tripId) {
        UUID user=CurrentUser.id(); var trip=trips.owned(user,tripId);
        List<CategoryTotal> categories=expenses.totalsByCategory(tripId,user).stream().map(r->new CategoryTotal((String)r[0],(BigDecimal)r[1])).toList();
        BigDecimal spent=expenses.totalForTrip(tripId,user);
        return new BudgetSummary(spent,trip.getBudgetAmount(),categories,trip.getBudgetAmount()==null?null:trip.getBudgetAmount().subtract(spent));
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public ExpenseView create(@PathVariable UUID tripId,@Valid @RequestBody ExpenseRequest body) {
        var trip=trips.owned(CurrentUser.id(),tripId);
        return ExpenseView.from(expenses.save(new Expense(trip,body.category(),body.description(),body.amount(),trip.getCurrency(),body.expenseDate())));
    }
    @PutMapping("/{expenseId}") public ExpenseView update(@PathVariable UUID tripId,@PathVariable UUID expenseId,@Valid @RequestBody ExpenseRequest body) {
        UUID user=CurrentUser.id(); trips.owned(user,tripId);
        Expense old=expenses.findById(expenseId).filter(e->e.getTrip().getId().equals(tripId)&&e.getTrip().getUser().getId().equals(user))
            .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Expense not found."));
        old.update(body.category(),body.description(),body.amount(),body.expenseDate());
        return ExpenseView.from(expenses.save(old));
    }
    @DeleteMapping("/{expenseId}") public void delete(@PathVariable UUID tripId,@PathVariable UUID expenseId) {
        UUID user=CurrentUser.id(); trips.owned(user,tripId);
        Expense expense=expenses.findById(expenseId).filter(e->e.getTrip().getId().equals(tripId)&&e.getTrip().getUser().getId().equals(user))
            .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Expense not found."));
        expenses.delete(expense);
    }
    public record ExpenseRequest(@NotBlank @Size(max=60) String category,@NotBlank @Size(max=180) String description,
        @NotNull @DecimalMin("0.01") BigDecimal amount,@NotNull LocalDate expenseDate) {}
    public record ExpenseView(UUID id,String category,String description,BigDecimal amount,String currency,LocalDate expenseDate) {
        static ExpenseView from(Expense e){return new ExpenseView(e.getId(),e.getCategory(),e.getDescription(),e.getAmount(),e.getCurrency(),e.getExpenseDate());}
    }
    public record CategoryTotal(String category,BigDecimal amount) {}
    public record BudgetSummary(BigDecimal spent,BigDecimal budget,List<CategoryTotal> categories,BigDecimal remaining) {}
}
