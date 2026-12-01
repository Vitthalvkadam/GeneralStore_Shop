package com.shopready.service;

import com.shopready.model.*;
import com.shopready.repo.*;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** On first start: creates the shopkeeper account, default settings and loads the CSV catalogue. */
@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final ProductRepository products;
    private final AdminRepository admins;
    private final SettingsRepository settings;
    private final PasswordEncoder encoder;
    private final String adminEmail, adminPassword;

    public DataSeeder(ProductRepository products, AdminRepository admins, SettingsRepository settings, PasswordEncoder encoder,
                      @Value("${app.admin.email}") String adminEmail, @Value("${app.admin.password}") String adminPassword) {
        this.products = products; this.admins = admins; this.settings = settings; this.encoder = encoder;
        this.adminEmail = adminEmail; this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) throws Exception {
        if (admins.count() == 0) {
            AdminUser a = new AdminUser();
            a.email = adminEmail.trim().toLowerCase();
            a.passwordHash = encoder.encode(adminPassword);
            admins.save(a);
            log.info("Created shopkeeper account: {}", a.email);
        }
        if (settings.count() == 0) settings.save(new StoreSettings());
        if (products.count() == 0) {
            int n = 0;
            try (var in = new BufferedReader(new InputStreamReader(new ClassPathResource("seed/general_store_items.csv").getInputStream(), StandardCharsets.UTF_8))) {
                String line = in.readLine(); // header
                List<Product> batch = new ArrayList<>();
                while ((line = in.readLine()) != null) {
                    if (line.isBlank()) continue;
                    List<String> c = splitCsv(line.replace("\uFEFF", ""));
                    if (c.size() < 4) continue;
                    Product p = new Product();
                    p.name = c.get(0); p.category = c.get(1); p.unitSize = c.get(2); p.price = new BigDecimal(c.get(3));
                    batch.add(p); n++;
                }
                products.saveAll(batch);
            }
            log.info("Loaded {} products from CSV", n);
        }
    }

    /** Minimal CSV splitter that respects "quoted, fields". */
    static List<String> splitCsv(String line) {
        List<String> out = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean quoted = false;
        for (char ch : line.toCharArray()) {
            if (ch == '"') quoted = !quoted;
            else if (ch == ',' && !quoted) { out.add(sb.toString().trim()); sb.setLength(0); }
            else sb.append(ch);
        }
        out.add(sb.toString().trim());
        return out;
    }
}
