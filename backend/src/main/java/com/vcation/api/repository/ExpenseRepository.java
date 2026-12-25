package com.vcation.api.repository;
import com.vcation.api.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
public interface ExpenseRepository extends JpaRepository<Expense,UUID> {
    java.util.Optional<Expense> findByIdAndTrip_IdAndTrip_User_Id(UUID expenseId,UUID tripId,UUID userId);
    List<Expense> findByTrip_IdAndTrip_User_IdOrderByExpenseDateDesc(UUID tripId,UUID userId);
    void deleteByTrip_Id(UUID tripId);
    @Query("select coalesce(sum(e.amount),0) from Expense e where e.trip.id=:tripId and e.trip.user.id=:userId")
    BigDecimal totalForTrip(@Param("tripId") UUID tripId,@Param("userId") UUID userId);
    @Query("select e.category,coalesce(sum(e.amount),0) from Expense e where e.trip.id=:tripId and e.trip.user.id=:userId group by e.category")
    List<Object[]> totalsByCategory(@Param("tripId") UUID tripId,@Param("userId") UUID userId);
}
