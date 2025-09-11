package com.ssafy.backend.enums;

public enum PackStatus {
    UPCOMING,   // 공개 예정 (now < startsAt)
    PUBLIC,     // 판매 중   (startsAt <= now < endsAt && 재고 > 0)
    SOLD_OUT,   // 품절      (재고 <= 0)
    ENDED;      // 판매 종료 (now >= endsAt)

    public static PackStatus from(String s) {
        if (s == null) return null;
        try { return PackStatus.valueOf(s); }
        catch (IllegalArgumentException e) { return null; }
    }
}
