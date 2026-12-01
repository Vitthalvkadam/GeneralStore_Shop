package com.shopready.web;

import com.shopready.dto.Dtos.*;
import com.shopready.model.Product;
import com.shopready.model.StoreSettings;
import com.shopready.repo.*;
import com.shopready.service.ImageStorage;
import com.shopready.service.OrderService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/** Everything here requires the shopkeeper's JWT (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final ProductRepository products;
    private final OrderRepository orders;
    private final SettingsRepository settings;
    private final OrderService orderService;
    private final ImageStorage images;

    public AdminController(ProductRepository products, OrderRepository orders, SettingsRepository settings,
                           OrderService orderService, ImageStorage images) {
        this.products = products; this.orders = orders; this.settings = settings;
        this.orderService = orderService; this.images = images;
    }

    @GetMapping("/me")
    public Map<String, String> me(Principal p) { return Map.of("email", p.getName()); }

    // ---------- products ----------
    @PostMapping(value = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductView add(@RequestParam String name, @RequestParam String category,
                           @RequestParam(required = false) String unitSize, @RequestParam BigDecimal price,
                           @RequestParam(required = false) MultipartFile image) {
        Product p = new Product();
        fill(p, name, category, unitSize, price);
        if (image != null && !image.isEmpty()) p.imageFile = images.save(image);
        return ProductView.of(products.save(p));
    }

    @PutMapping(value = "/products/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductView update(@PathVariable Long id, @RequestParam String name, @RequestParam String category,
                              @RequestParam(required = false) String unitSize, @RequestParam BigDecimal price,
                              @RequestParam(required = false) MultipartFile image,
                              @RequestParam(defaultValue = "false") boolean removeImage) {
        Product p = products.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        fill(p, name, category, unitSize, price);
        if (image != null && !image.isEmpty()) {
            String old = p.imageFile;
            p.imageFile = images.save(image);
            images.delete(old);
        } else if (removeImage) {
            images.delete(p.imageFile);
            p.imageFile = null;
        }
        return ProductView.of(products.save(p));
    }

    @DeleteMapping("/products/{id}")
    public void delete(@PathVariable Long id) {
        Product p = products.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        images.delete(p.imageFile);
        products.delete(p);
    }

    private void fill(Product p, String name, String category, String unitSize, BigDecimal price) {
        if (name.isBlank() || name.length() > 120) bad("Product name is required (max 120 characters)");
        if (category.isBlank() || category.length() > 80) bad("Category is required (max 80 characters)");
        if (unitSize != null && unitSize.length() > 40) bad("Unit size is too long");
        if (price == null || price.signum() <= 0 || price.compareTo(new BigDecimal("1000000")) >= 0) bad("Enter a valid price");
        p.name = name.trim();
        p.category = category.trim();
        p.unitSize = unitSize == null ? "" : unitSize.trim();
        p.price = price.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private static void bad(String m) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, m); }

    // ---------- orders ----------
    @GetMapping("/orders")
    public List<OrderView> orders() {
        return orders.findAllByOrderByCreatedAtDesc().stream().map(o -> OrderView.of(o, true)).toList();
    }

    @PatchMapping("/orders/{id}/status")
    public OrderView status(@PathVariable Long id, @Valid @RequestBody StatusRequest r) {
        return OrderView.of(orderService.setStatus(id, r.status()), true);
    }

    @PatchMapping("/orders/{id}/payment")
    public OrderView payment(@PathVariable Long id, @Valid @RequestBody PaymentRequest r) {
        return OrderView.of(orderService.setPayment(id, r.paymentStatus()), true);
    }

    // ---------- settings ----------
    @PutMapping("/settings")
    public SettingsView saveSettings(@Valid @RequestBody SettingsRequest r) {
        StoreSettings s = settings.findById(1L).orElseGet(StoreSettings::new);
        s.shopName = r.shopName().trim();
        s.upiId = r.upiId() == null ? "" : r.upiId().trim();
        s.upiName = r.upiName() == null ? "" : r.upiName().trim();
        settings.save(s);
        return new SettingsView(s.shopName, s.upiId, s.upiName);
    }
}
