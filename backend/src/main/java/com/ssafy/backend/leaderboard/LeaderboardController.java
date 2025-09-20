package com.ssafy.backend.leaderboard;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import static com.ssafy.backend.leaderboard.LeaderboardDtos.*;

@RestController
@RequestMapping("/leaderboards")
@RequiredArgsConstructor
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
}
