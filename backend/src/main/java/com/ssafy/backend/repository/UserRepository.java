package com.ssafy.backend.repository;

import com.ssafy.backend.domain.User;
import com.ssafy.backend.enums.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailAndProvider(String email, AuthProvider provider);
}