package com.shopready.dto;

import com.shopready.model.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class Dtos {
    private Dtos() {}

    public record ProductView(Long id, String name, String category, String unitSize, BigDecimal price, String imageUrl) {
        public static ProductView of(Product p) {
            return new ProductView(p.id, p.name, p.category, p.unitSize, p.price,
                    p.imageFile == null ? null : "/uploads/" + p.imageFile);
        }
    }

    public record LineView(Long productId, String name, String unitSize, BigDecimal price, int qty) {}

    public record OrderView(Long id, String code, String customerName, String phone, String note, BigDecimal total,
                            OrderStatus status, PaymentMethod paymentMethod, PaymentStatus paymentStatus,
                            String utr, Instant createdAt, List<LineView> lines) {
        /** Phone number is only included for the shopkeeper. */
        public static OrderView of(CustomerOrder o, boolean admin) {
            return new OrderView(o.id, o.code, o.customerName, admin ? o.phone : null, o.note, o.total, o.status,
                    o.paymentMethod, o.paymentStatus, o.utr, o.createdAt,
                    o.lines.stream().map(l -> new LineView(l.productId, l.name, l.unitSize, l.price, l.qty)).toList());
        }
    }

    public record OrderRequest(
            @NotBlank @Size(max = 60) String customerName,
            @NotBlank @Pattern(regexp = "\\d{10}", message = "Enter a 10-digit mobile number") String phone,
            @Size(max = 300) String note,
            @NotNull PaymentMethod paymentMethod,
            @NotEmpty @Size(max = 100) List<@Valid Item> items) {
        public record Item(@NotNull Long productId, @Min(1) @Max(50) int qty) {}
    }

    public record ClaimRequest(String utr) {}
    public record StatusRequest(@NotNull OrderStatus status) {}
    public record PaymentRequest(@NotNull PaymentStatus paymentStatus) {}

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {}
    public record LoginResponse(String token, String email) {}

    public record SettingsView(String shopName, String upiId, String upiName) {}
    public record SettingsRequest(
            @NotBlank @Size(max = 60) String shopName,
            @Pattern(regexp = "^$|^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,40}$", message = "UPI ID looks wrong (example: shopname@upi)") String upiId,
            @Size(max = 60) String upiName) {}
}
