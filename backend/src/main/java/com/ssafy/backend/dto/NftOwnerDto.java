package com.ssafy.backend.dto;

public record NftOwnerDto(
    Long nftId,
    Long cardId,
    Integer serialNum,
    Integer ownerId,
    String ownerName,
    String ownerImageBucket,
    String ownerImageKey
) {}

