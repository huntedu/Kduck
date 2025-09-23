package com.ssafy.backend.service;

import com.ssafy.backend.dto.NftDtos;
import com.ssafy.backend.dto.NftOwnerDto;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.domain.Card;
import com.ssafy.backend.s3.S3UrlService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class NftOwnerService {

    private final NftRepository nftRepo;
    private final CardRepository cardRepo;
    private final S3UrlService s3UrlService;

    // 전체 목록
    @Transactional(readOnly = true)
    public List<NftDtos.NftOwnerResponse> listOwnersByCard(Long cardId) {
        List<NftOwnerDto> nftOwnerDtos = nftRepo.findOwnersByCardId(cardId);
        List<NftDtos.NftOwnerResponse> nftDtos = new ArrayList<>();
        for (NftOwnerDto nftOwnerDto : nftOwnerDtos) {
            nftDtos.add(new NftDtos.NftOwnerResponse(
                    nftOwnerDto.nftId(),
                    nftOwnerDto.cardId(),
                    nftOwnerDto.serialNum(),
                    nftOwnerDto.ownerId(),
                    nftOwnerDto.ownerName(),
                    s3UrlService.presignedGet(nftOwnerDto.ownerImageBucket(), nftOwnerDto.ownerImageKey(), Duration.ofMinutes(30))
            ));
        }
        return nftDtos;
    }

    // 타깃 시리얼 단건 조회 (뽑혔는지 체크)
    @Transactional(readOnly = true)
    public SerialCheckResult checkSerialOwner(Long cardId, int targetSerial) {
        var hit = nftRepo.findOwnerByCardIdAndSerial(cardId, targetSerial);
        if (hit.isPresent()) {
            var dto = hit.get();
            return new SerialCheckResult(
                "owned",
                dto.serialNum(),
                dto.ownerId()
            );
        } else {
            // 카드 총 수량과 현재 발행 수 파악해서 “아직 미발행인지/아예 존재 불가인지”도 알려주기
            var card = cardRepo.findById(cardId.intValue())
                               .orElseThrow(() -> new EntityNotFoundException("CARD_NOT_FOUND"));
            int total = Optional.ofNullable(card.getQuantity()).orElse(0);
            String note = (targetSerial <= total) ? "not_minted_yet" : "invalid_serial";
            return new SerialCheckResult(note, targetSerial, null);
        }
    }

    public record SerialCheckResult(
        String status,              // owned | not_minted_yet | invalid_serial
        Integer serialNum,
        Integer ownerId
    ) {}
}
