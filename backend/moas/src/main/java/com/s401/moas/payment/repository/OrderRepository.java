package com.s401.moas.payment.repository;

import com.s401.moas.payment.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, String> {
}