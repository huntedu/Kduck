package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Group;
import com.ssafy.backend.domain.Idol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IdolRepository extends JpaRepository<Idol,Long> {
    boolean existsByName(String name);

    List<Idol> findByGroup(Group group);
}
