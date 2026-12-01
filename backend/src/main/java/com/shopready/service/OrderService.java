package com.shopready.service;

import com.shopready.dto.Dtos.OrderRequest;
import com.shopready.model.*;
import com.shopready.repo.*;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private static final String ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion
    private final SecureRandom rnd = new SecureRandom();
    private final OrderRepository orders;
    private final ProductRepository products;

    public OrderService(OrderRepository orders, ProductRepository products) {
        this.orders = orders;
        this.products = products;
    }

    /** Prices always come from the database, never from the browser. */
    @Transactional
    public CustomerOrder create(OrderRequest r) {
        Map<Long, Integer> qty = new LinkedHashMap<>();
        r.items().forEach(it -> qty.merge(it.productId(), it.qty(), Integer::sum));
        Map<Long, Product> found = products.findAllById(qty.keySet()).stream()
                .collect(Collectors.toMap(p -> p.id, Function.identity()));

        CustomerOrder o = new CustomerOrder();
        BigDecimal total = BigDecimal.ZERO;
        for (var e : qty.entrySet()) {
            Product p = found.get(e.getKey());
            if (p == null) throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "An item in your basket is no longer in the store. Please refresh and check your basket.");
            int q = Math.min(e.getValue(), 50);
            OrderLine l = new OrderLine();
            l.productId = p.id; l.name = p.name; l.unitSize = p.unitSize; l.price = p.price; l.qty = q;
            o.lines.add(l);
            total = total.add(p.price.multiply(BigDecimal.valueOf(q)));
        }
        o.total = total;
        o.customerName = r.customerName().trim();
        o.phone = r.phone();
        o.note = r.note() == null || r.note().isBlank() ? null : r.note().trim();
        o.paymentMethod = r.paymentMethod();
        o.code = newCode();
        return orders.save(o);
    }

    @Transactional
    public CustomerOrder claimPayment(String code, String utr) {
        CustomerOrder o = byCode(code);
        if (o.status == OrderStatus.CANCELLED) throw new ResponseStatusException(HttpStatus.CONFLICT, "This order was cancelled");
        if (o.paymentStatus == PaymentStatus.CONFIRMED) return o;
        if (utr != null && !utr.isBlank() && !utr.matches("[A-Za-z0-9]{6,30}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Reference number should be letters/digits only (usually 12 digits)");
        o.paymentMethod = PaymentMethod.UPI;
        o.paymentStatus = PaymentStatus.CLAIMED;
        o.utr = utr == null || utr.isBlank() ? null : utr.trim();
        return o;
    }

    @Transactional
    public CustomerOrder setStatus(Long id, OrderStatus s) {
        CustomerOrder o = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        o.status = s;
        return o;
    }

    @Transactional
    public CustomerOrder setPayment(Long id, PaymentStatus s) {
        CustomerOrder o = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        o.paymentStatus = s;
        return o;
    }

    public CustomerOrder byCode(String code) {
        return orders.findByCode(code.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    private String newCode() {
        String c;
        do {
            StringBuilder sb = new StringBuilder("SR-");
            for (int i = 0; i < 6; i++) sb.append(ALPHABET.charAt(rnd.nextInt(ALPHABET.length())));
            c = sb.toString();
        } while (orders.existsByCode(c));
        return c;
    }
}
