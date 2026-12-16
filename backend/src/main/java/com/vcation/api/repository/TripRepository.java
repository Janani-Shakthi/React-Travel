package com.vcation.api.repository;
import com.vcation.api.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface TripRepository extends JpaRepository<Trip,UUID> {
    List<Trip> findByUser_IdOrderByCreatedAtDesc(UUID userId);
    Optional<Trip> findByIdAndUser_Id(UUID id,UUID userId);
    void deleteByUser_Id(UUID userId);
}
