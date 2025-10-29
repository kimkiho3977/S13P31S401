package com.s401.moas.portfolio.repository;

import com.s401.moas.portfolio.domain.PortfolioImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PortfolioImageRepository extends JpaRepository<PortfolioImage, Long> {
    // PortfolioImageRepository.java에 추가
    Optional<PortfolioImage> findByOriginalImageId(Long originalImageId);
}
