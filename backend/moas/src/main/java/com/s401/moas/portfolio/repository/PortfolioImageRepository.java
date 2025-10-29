package com.s401.moas.portfolio.repository;

import com.s401.moas.portfolio.domain.PortfolioImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PortfolioImageRepository extends JpaRepository<PortfolioImage, Long> {
}
