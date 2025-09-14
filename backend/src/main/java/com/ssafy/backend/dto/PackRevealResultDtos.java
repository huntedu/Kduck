package com.ssafy.backend.dto;

import java.time.LocalDateTime;
import java.util.List;
import lombok.Data;

public class PackRevealResultDtos {
    private Long revealId;
    private Long orderId;
    private LocalDateTime openedAt;
    private List<RevealedCard> items;

    @Data
    public static class RevealedCard {
        private Long cardId;
        private Long nftId;   
    }
}
