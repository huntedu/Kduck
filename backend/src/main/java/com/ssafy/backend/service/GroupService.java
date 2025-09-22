package com.ssafy.backend.service;

import com.ssafy.backend.domain.Group;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.GroupIdolDtos;
import com.ssafy.backend.repository.GroupRepository;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.s3.S3StorageService;
import com.ssafy.backend.s3.S3UrlService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GroupService {
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final S3StorageService s3Storage;
    private final S3UrlService s3UrlService;

    public GroupIdolDtos.GroupResponse create(GroupIdolDtos.GroupCreateRequest groupCreateRequest, MultipartFile coverImage, Integer userId) throws IOException {
        if(groupRepository.existsByName(groupCreateRequest.name())){
            throw new DataIntegrityViolationException("Group already exists");
        }

        User user = userRepository.findById(userId).orElseThrow(()->new EntityNotFoundException("User not found"));

        String coverBucket = null, coverKey = null;
        if (coverImage != null && !coverImage.isEmpty()) {
            S3StorageService.S3Ref ref = s3Storage.uploadProfileImage(coverImage);
            coverBucket = ref.bucket();
            coverKey = ref.key();
        }

        Group saved = groupRepository.save(
                Group.builder()
                        .name(groupCreateRequest.name())
                        .description(groupCreateRequest.description())
                        .groupImgKey(coverKey)
                        .provider(user)
                        .build()
        );

        return new GroupIdolDtos.GroupResponse(
                saved.getId(),
                saved.getName(),
                saved.getDescription(),
                s3UrlService.presignedGet("soboro-profile" ,saved.getGroupImgKey(), Duration.ofMinutes(30))
        );

    }

    public List<GroupIdolDtos.GroupResponse> getGroups(Integer userId) {
        User user  = userRepository.findById(userId).orElseThrow(()->new EntityNotFoundException("User not found"));

        List<Group> groups = groupRepository.findAllByProvider(user);
        List<GroupIdolDtos.GroupResponse> response = new ArrayList<>();
        
        for (Group group : groups) {
            response.add(new GroupIdolDtos.GroupResponse(
                    group.getId(),
                    group.getName(),
                    group.getDescription(),
                    s3UrlService.presignedGet("soboro-profile" ,group.getGroupImgKey(), Duration.ofMinutes(30))
            ));
        }
        return response;

    }

    public List<GroupIdolDtos.GroupResponse> getAllGroups() {
        List<Group> groups = groupRepository.findAll();
        List<GroupIdolDtos.GroupResponse> response = new ArrayList<>();
        for (Group group : groups) {
            response.add(new GroupIdolDtos.GroupResponse(
                    group.getId(),
                    group.getName(),
                    group.getDescription(),
                    s3UrlService.presignedGet("soboro-profile" ,group.getGroupImgKey(), Duration.ofMinutes(30))
            ));
        }
        return response;
    }

    public void delete(Integer groupId) {
        Group group = groupRepository.findById(groupId).orElseThrow(()->new EntityNotFoundException("Group not found"));
        groupRepository.delete(group);
    }
}
