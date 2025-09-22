package com.ssafy.backend.dto;

public class OverviewDtos {
    public record KpiResponse(
            Long listingsCount,
            Long transactionsCount,
            Long usersCount
    ){}
}
