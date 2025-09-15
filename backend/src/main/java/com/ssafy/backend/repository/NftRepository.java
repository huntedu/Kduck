package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Nft;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NftRepository extends JpaRepository<Nft, Long> {
    List<Nft> findAllByOwnerId(Integer ownerId);
}

