package com.ssafy.backend.dto;

public class GroupIdolDtos {
    public record GroupCreateRequest(
            String name,
            String description
    ){}

    public record GroupResponse(
            Integer groupId,
            String name,
            String description,
            String imgUrl
    ){}

    public record idolCreateRequest (
            Integer groupId,
            String name,
            String description
    ){}

    public record IdolResponse(
            Integer idolId,
            String name,
            String description,
            String imgUrl
    ){}
}
