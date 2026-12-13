package com.gramconnect.repository;

import com.gramconnect.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByPhone(String phone);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);

    @Query("{ $and: [ { $or: [ { 'role': ?0 }, { $where: '?0 == null' } ] }, " +
           "{ $or: [ { 'name': { $regex: ?1, $options: 'i' } }, { 'email': { $regex: ?1, $options: 'i' } } ] } ] }")
    Page<User> findByRoleAndSearch(User.Role role, String search, Pageable pageable);

    long countByRole(User.Role role);
    long countByIsActive(Boolean isActive);
}
