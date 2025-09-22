package com.ssafy.backend.service;

import com.ssafy.backend.domain.Group;
import com.ssafy.backend.domain.Idol;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.GroupIdolDtos;
import com.ssafy.backend.repository.GroupRepository;
import com.ssafy.backend.repository.IdolRepository;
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
public class IdolService {
    private final IdolRepository idolRepository;
    private final GroupRepository groupRepository;
    private final S3StorageService s3Storage;
    private final S3UrlService s3Url;


    public GroupIdolDtos.IdolResponse create(GroupIdolDtos.idolCreateRequest request, MultipartFile coverImage) throws IOException {
        if(idolRepository.existsByName(request.name())){
            throw new DataIntegrityViolationException("idol already exists");
        }

        Group group = groupRepository.findById(request.groupId()).orElseThrow(()->new EntityNotFoundException("Group not found"));

        String coverBucket = null, coverKey = null;
        if (coverImage != null && !coverImage.isEmpty()) {
            S3StorageService.S3Ref ref = s3Storage.uploadProfileImage(coverImage);
            coverBucket = ref.bucket();
            coverKey = ref.key();
        }

        Idol saved = idolRepository.save(
                Idol.builder()
                        .name(request.name())
                        .description(request.description())
                        .idolImgKey(coverKey)
                        .group(group)
                        .build()
        );

        return new GroupIdolDtos.IdolResponse(
                saved.getId(),
                saved.getName(),
                saved.getDescription(),
                s3Url.presignedGet("soboro-profile", saved.getIdolImgKey(), Duration.ofMinutes(30))
        );

    }

    public List<GroupIdolDtos.IdolResponse> getIdolByGroupId(Integer groupId) {
        Group group = groupRepository.findById(groupId).orElseThrow(()->new EntityNotFoundException("Group not found"));

        List<Idol> idols = idolRepository.findByGroup(group);
        List<GroupIdolDtos.IdolResponse> response = new ArrayList<>();

        for(Idol idol : idols){
            response.add(new GroupIdolDtos.IdolResponse(
                    idol.getId(),
                    idol.getName(),
                    idol.getDescription(),
                    s3Url.presignedGet("soboro-profile", idol.getIdolImgKey(), Duration.ofMinutes(30))
            ));
        }

        return response;
    }
}
