package com.ssafy.backend.dto;

public class GroupIdolDtos {
    public record GroupCreateRequest(
            String name,
            String description
    ){}

    public record GroupResponse(
            String name,
            String description,
            String imgUrl
    ){}
}
