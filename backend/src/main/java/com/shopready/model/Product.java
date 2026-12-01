package com.shopready.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 120) public String name;
    @Column(nullable = false, length = 80) public String category;
    @Column(length = 40) public String unitSize;
    @Column(nullable = false, precision = 10, scale = 2) public BigDecimal price;
    /** File name inside the upload dir. null = the frontend draws an automatic illustration. */
    @Column(length = 80) public String imageFile;
}
