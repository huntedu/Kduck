package com.ssafy.backend.repository;

import com.ssafy.backend.domain.User;
import com.ssafy.backend.enums.AuthProvider;
import com.ssafy.backend.enums.Role;

import jakarta.persistence.criteria.CriteriaBuilder.In;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmailAndProvider(String email, AuthProvider provider);

    boolean existsByEmailAndProvider(@NotBlank @Email String email, @NotNull AuthProvider provider);

    boolean existsByEmailAndProviderAndIdNot(String newEmail, AuthProvider newProvider, Integer userId);

    List<User> findByRole(Role role);

    @Query("""
        select u.walletAddress
        from User u
        where u.id = :userId
    """)
    String findWalletAddressById(Integer userId);

    Optional<User> findByEmail(String email);
}
