package com.vcation.api.repository;
import com.vcation.api.entity.ItineraryVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface ItineraryVersionRepository extends JpaRepository<ItineraryVersion,UUID> {
    List<ItineraryVersion> findByTrip_IdAndTrip_User_IdOrderByVersionNumberDesc(UUID tripId,UUID userId);
    Optional<ItineraryVersion> findByIdAndTrip_IdAndTrip_User_Id(UUID id,UUID tripId,UUID userId);
    Optional<ItineraryVersion> findTopByTrip_IdOrderByVersionNumberDesc(UUID tripId);
    List<ItineraryVersion> findByTrip_IdAndActiveTrue(UUID tripId);
    void deleteByTrip_Id(UUID tripId);
}
