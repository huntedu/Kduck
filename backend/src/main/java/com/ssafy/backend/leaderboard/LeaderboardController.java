package com.ssafy.backend.leaderboard;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.*;

import static com.ssafy.backend.leaderboard.LeaderboardDtos.*;

@RestController
@RequestMapping("/leaderboards")
@RequiredArgsConstructor
@ConditionalOnProperty(name = "redis.enabled", havingValue = "true")
public class LeaderboardController {

    private final LeaderboardQueryService service;

    @GetMapping("/nft/max")
    public LeaderboardDtos.LeaderboardResponse<NftItem> getNftMax(
            @RequestParam(defaultValue = "100") int limit
    ) {
        return service.getNftMax(limit);
    }

    @GetMapping("/user/max")
    public LeaderboardResponse<UserItem> getUserMax(
            @RequestParam(defaultValue = "100") int limit
    ) {
        return service.getUserMax(limit);
    }

    @GetMapping("/user/purchase/max")
    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.UserPurchaseItem> getUserPurchaseMax(
            @RequestParam(defaultValue = "100") int limit
    ) {
        return service.getUserPurchaseMax(limit);
    }

    @GetMapping("/idol/sum")
    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.IdolSumItem> getIdolSum(@RequestParam(defaultValue = "100") int limit) {
        return service.getIdolSumMax(limit);
    }

    @GetMapping("/group/sum")
    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.GroupSumItem> getGroupSum(@RequestParam(defaultValue = "100") int limit) {
        return service.getGroupSumMax(limit);
    }


}
