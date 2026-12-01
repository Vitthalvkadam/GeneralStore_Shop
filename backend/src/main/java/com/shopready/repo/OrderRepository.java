package com.shopready.repo;

import com.shopready.model.CustomerOrder;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
    Optional<CustomerOrder> findByCode(String code);
    boolean existsByCode(String code);
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
    List<CustomerOrder> findByCodeIn(Collection<String> codes);
}
