package com.s401.moas.portfolio.repository;

import com.s401.moas.portfolio.domain.PortfolioFile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PortfolioFileRepository extends JpaRepository<PortfolioFile, Long> {
}
