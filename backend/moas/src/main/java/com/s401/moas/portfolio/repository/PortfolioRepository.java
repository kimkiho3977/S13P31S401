package com.s401.moas.portfolio.repository;

import com.s401.moas.portfolio.domain.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    List<Portfolio> findByMemberIdAndDeletedAtIsNull(Integer memberId);

}
