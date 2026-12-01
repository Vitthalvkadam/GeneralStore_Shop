package com.shopready.web;

import com.shopready.dto.Dtos.*;
import com.shopready.repo.OrderRepository;
import com.shopready.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

/** Customer side. No login: the random order code is the "key" to an order. */
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;
    private final OrderRepository repo;

    public OrderController(OrderService service, OrderRepository repo) {
        this.service = service; this.repo = repo;
    }

    @PostMapping
    public OrderView create(@Valid @RequestBody OrderRequest r) {
        return OrderView.of(service.create(r), false);
    }

    @GetMapping("/{code}")
    public OrderView get(@PathVariable String code) {
        return OrderView.of(service.byCode(code), false);
    }

    /** Used by "My orders" to refresh the status of codes saved in the browser. */
    @GetMapping
    public List<OrderView> byCodes(@RequestParam(defaultValue = "") List<String> codes) {
        var clean = codes.stream().map(c -> c.trim().toUpperCase()).filter(c -> !c.isEmpty()).limit(50).toList();
        if (clean.isEmpty()) return List.of();
        return repo.findByCodeIn(clean).stream().map(o -> OrderView.of(o, false)).toList();
    }

    @PostMapping("/{code}/payment-claim")
    public OrderView claim(@PathVariable String code, @RequestBody(required = false) ClaimRequest r) {
        return OrderView.of(service.claimPayment(code, r == null ? null : r.utr()), false);
    }
}
