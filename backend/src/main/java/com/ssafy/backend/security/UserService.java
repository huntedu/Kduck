package com.ssafy.backend.security;

import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.enums.Role;
import com.ssafy.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;


    public UserDtos.UserResponse create(UserDtos.CreateUserRequest request) {
        if(userRepository.existsByEmailAndProvider(request.email(), request.provider())){
            throw new DataIntegrityViolationException("Email or Provider already exists");
        }
        User user = User.builder()
                .name(request.name())
                .email(request.email())
                .provider(request.provider())
                .profileImageUrl(request.profileImageUrl())
                .role(Role.USER)
                .build();
        User saved= userRepository.save(user);
        return toResponse(saved);
    }

    public UserDtos.UserResponse update(Integer userId, UserDtos.UpdateUserRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        String newEmail = req.email() != null ? req.email() : user.getEmail();
        var newProvider = req.provider() != null ? req.provider() : user.getProvider();
        if (req.email() != null || req.provider() != null) {
            if (userRepository.existsByEmailAndProviderAndIdNot(newEmail, newProvider, userId)) {
                throw new DataIntegrityViolationException("Duplicated (email, provider)");
            }
        }

        User updateUser = User.builder()
                .id(userId)
                .name(req.name())
                .email(newEmail)
                .provider(newProvider)
                .profileImageUrl(req.profileImageUrl())
                .role(Role.USER)
                .build();

        userRepository.save(updateUser);

        return toResponse(updateUser);
    }

    private static UserDtos.UserResponse toResponse(User u) {
        return new UserDtos.UserResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole() != null ? u.getRole().name() : null,
                u.getProfileImageUrl(),
                u.getProvider() != null ? u.getProvider().name() : null
        );
    }

    public void delete(Integer userId) {
        if (!userRepository.existsById(userId)) {
            throw new EntityNotFoundException("User not found: " + userId);
        }
        userRepository.deleteById(userId);
    }
}
