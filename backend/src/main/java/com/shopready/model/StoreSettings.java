package com.shopready.model;

import jakarta.persistence.*;

/** Single row (id = 1) holding shop name and UPI details. */
@Entity
@Table(name = "store_settings")
public class StoreSettings {
    @Id public Long id = 1L;
    @Column(nullable = false, length = 60) public String shopName = "ShopReady General Store";
    @Column(length = 100) public String upiId = "";
    @Column(length = 60) public String upiName = "";
}
