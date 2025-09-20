package com.ssafy.backend.repository;

import com.ssafy.backend.domain.NFT;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NftRepository extends JpaRepository<NFT, Long> {
    List<NFT> findAllByOwnerId(Integer ownerId);
}

