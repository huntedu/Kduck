package com.ssafy.backend.domain;

import com.ssafy.backend.enums.AuthProvider;
import com.ssafy.backend.enums.Role;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Builder(toBuilder = true)
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_users_email_provider", columnNames = {"email", "provider"})
        }
)
public class User extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Integer id;

    @Column(name = "name", nullable = false, columnDefinition = "text")
    private String name;

    @Column(name = "email", nullable = false, columnDefinition = "text")
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, columnDefinition = "text")
    @Builder.Default
    private Role role = Role.USER;

    @Column(name = "profile_image_bucket", columnDefinition = "text")
    private String profileImageBucket;

    @Column(name = "profile_image_key", columnDefinition = "text")
    private String profileImageKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider", columnDefinition = "text")
    private AuthProvider provider;

    @Column(name = "wallet_address", columnDefinition = "text")
    private String walletAddress;

    @Column(name = "wallet_private_key", columnDefinition = "text")
    private String walletPrivateKey;
}
