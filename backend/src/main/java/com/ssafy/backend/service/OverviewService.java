package com.ssafy.backend.service;

import com.ssafy.backend.dto.OverviewDtos;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.repository.ListingRepository;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.OfferRepository;
import com.ssafy.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class OverviewService {
    private final ListingRepository listingRepository;
    private final OfferRepository offerRepository;
    private final TransactionRepository transactionRepository;
    private final NftRepository nftRepository;

    public OverviewDtos.KpiResponse getKpi() {
        long listings = listingRepository.findstatusAllcount(ListingStatus.ACTIVE);
        long offers = offerRepository.findstatusAllcount(OfferStatus.PENDING);
        long transactions = transactionRepository.count();
        long users = nftRepository.countDistinctOwnerId();
        return new OverviewDtos.KpiResponse(listings + offers, transactions, users);
    }
}
