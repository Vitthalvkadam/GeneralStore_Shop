package com.shopready.web;

import com.shopready.dto.Dtos.*;
import com.shopready.repo.*;
import java.util.List;
import org.springframework.web.bind.annotation.*;

/** Read-only data any customer can see. */
@RestController
@RequestMapping("/api")
public class PublicController {
    private final ProductRepository products;
    private final SettingsRepository settings;

    public PublicController(ProductRepository products, SettingsRepository settings) {
        this.products = products; this.settings = settings;
    }

    @GetMapping("/products")
    public List<ProductView> products() {
        return products.findAllByOrderByCategoryAscNameAsc().stream().map(ProductView::of).toList();
    }

    @GetMapping("/settings")
    public SettingsView settings() {
        var s = settings.findById(1L).orElseGet(com.shopready.model.StoreSettings::new);
        return new SettingsView(s.shopName, s.upiId == null ? "" : s.upiId, s.upiName == null ? "" : s.upiName);
    }
}
