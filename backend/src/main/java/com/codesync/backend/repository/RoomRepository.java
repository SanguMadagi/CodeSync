package com.codesync.backend.repository;

import com.codesync.backend.entity.Room;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RoomRepository extends MongoRepository<Room, String> {
    List<Room> findByParticipantIdsContaining(String userId);
    List<Room> findByCreatorId(String creatorId);
}
