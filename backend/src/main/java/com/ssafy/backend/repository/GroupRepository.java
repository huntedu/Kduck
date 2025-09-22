package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Group;
import com.ssafy.backend.domain.Idol;
import com.ssafy.backend.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Integer> {
    boolean existsByName(String name);

    List<Group> findAllByProvider(User user);


}
