package com.vcation.api.repository;
import com.vcation.api.entity.SavedPlace;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
public interface SavedPlaceRepository extends JpaRepository<SavedPlace,UUID> {
    List<SavedPlace> findByUser_IdOrderByCreatedAtDesc(UUID userId);
    Optional<SavedPlace> findByIdAndUser_Id(UUID id,UUID userId);
    void deleteByUser_Id(UUID userId);
}
