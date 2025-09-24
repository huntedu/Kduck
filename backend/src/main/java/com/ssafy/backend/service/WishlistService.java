package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.domain.Wishlist;
import com.ssafy.backend.dto.WishlistDtos;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.repository.WishlistRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
public class  WishlistService {

    public enum Result { ADDED, ALREADY_EXISTS, DELETED, NOT_EXIST }

    private final WishlistRepository wishlistRepo;
    private final UserRepository userRepo;
    private final CardRepository cardRepo;
    private final IPFSService ipfsservice;

    /** 위시 등록: 결과코드만 반환 */
    @Transactional
    public Result add(WishlistDtos.CreateRequest req) {
        Integer userId = req.userId();
        Integer cardId = req.cardId();

        if (wishlistRepo.existsByUser_IdAndCard_Id(userId, cardId)) {
            return Result.ALREADY_EXISTS;
        }
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("USER_NOT_FOUND"));
        Card card = cardRepo.findById(cardId)
                .orElseThrow(() -> new EntityNotFoundException("CARD_NOT_FOUND"));

        Wishlist w = new Wishlist();
        w.setUser(user);
        w.setCard(card);
        wishlistRepo.save(w);
        return Result.ADDED;
    }

    /** 위시 삭제: 결과코드만 반환 */
    @Transactional
    public Result remove(WishlistDtos.DeleteRequest req) {
        Integer userId = req.userId();
        Integer cardId = req.cardId();
        if (wishlistRepo.existsByUser_IdAndCard_Id(userId, cardId)) {
            wishlistRepo.deleteByUser_IdAndCard_Id(userId, cardId);
            return Result.DELETED;
        }
        return Result.NOT_EXIST;
    }

    // ===== 조회는 기존대로 =====
    @Transactional(readOnly = true)
    public WishlistDtos.ProfileListResponse getProfileWishlist(Integer profileUserId) {
        var rows = wishlistRepo.findProfileWishlistRows(profileUserId);

        var items = rows.stream()
                .map(r -> new WishlistDtos.ProfileItem(
                        r.getCardId(),
                        r.getCardTitle(),
                        r.getArtistName(),
                        r.getProviderName(),
                        ipfsservice.toIpfsUrl(r.getimgCid(), r.getimgFilename()), // 여기서 URL 조립
                        ipfsservice.toIpfsUrl(r.getvideoCid(), r.getvideoFilename())
                ))
                .toList();

        return new WishlistDtos.ProfileListResponse(profileUserId, items.size(), items);
    }

    @Transactional(readOnly = true)
    public WishlistDtos.CardWishCountResponse getCardWishCount(Integer cardId, Integer meUserIdOrNull) {
        long cnt = wishlistRepo.countByCardId(cardId);
        boolean wishedByMe = (meUserIdOrNull != null)
                && wishlistRepo.existsByUser_IdAndCard_Id(meUserIdOrNull, cardId);
        return new WishlistDtos.CardWishCountResponse(cardId, cnt, wishedByMe);
    }

}
