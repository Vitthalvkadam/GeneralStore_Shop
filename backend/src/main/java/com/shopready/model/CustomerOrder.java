package com.shopready.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class CustomerOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, unique = true, length = 12) public String code;
    @Column(nullable = false, length = 60) public String customerName;
    @Column(nullable = false, length = 15) public String phone;
    @Column(length = 300) public String note;
    @Column(nullable = false, precision = 10, scale = 2) public BigDecimal total;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public OrderStatus status = OrderStatus.PLACED;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public PaymentMethod paymentMethod;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public PaymentStatus paymentStatus = PaymentStatus.PENDING;
    @Column(length = 40) public String utr;
    @Column(nullable = false) public Instant createdAt = Instant.now();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "order_lines", joinColumns = @JoinColumn(name = "order_id"))
    public List<OrderLine> lines = new ArrayList<>();
}
