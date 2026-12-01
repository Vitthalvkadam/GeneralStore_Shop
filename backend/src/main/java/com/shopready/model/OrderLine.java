package com.shopready.model;

import jakarta.persistence.Embeddable;
import java.math.BigDecimal;

/** Snapshot of a product at order time, so deleting a product never breaks old orders. */
@Embeddable
public class OrderLine {
    public Long productId;
    public String name;
    public String unitSize;
    public BigDecimal price;
    public int qty;
}
