package com.s401.moas.blockchain.controller;

import com.s401.moas.blockchain.domain.NftMetadata;
import com.s401.moas.blockchain.service.MetadataService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/metadata")
@RequiredArgsConstructor
public class MetadataController {

    private final MetadataService metadataService;

    /**
     * NFT 메타데이터를 반환하는 API 엔드포인트입니다.
     * OpenSea, Etherscan 등 외부 서비스가 이 URL을 호출하여 NFT 정보를 가져갑니다.
     *
     * @param tokenId 조회할 NFT의 토큰 ID (우리 시스템의 contract.id와 동일)
     * @return 표준 NFT 메타데이터 형식의 JSON
     */
    @GetMapping(value = "/{tokenId}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<NftMetadata> getMetadata(@PathVariable Long tokenId) {
        // MetadataService를 호출하여 동적으로 메타데이터를 생성합니다.
        NftMetadata metadata = metadataService.generateMetadata(tokenId);
        // 생성된 메타데이터를 HTTP 응답 본문에 담아 반환합니다.
        return ResponseEntity.ok(metadata);
    }
}
