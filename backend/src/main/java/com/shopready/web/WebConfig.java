package com.shopready.web;

import com.shopready.service.ImageStorage;
import java.util.concurrent.TimeUnit;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Serves uploaded product photos at /uploads/<random-name>. */
@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final ImageStorage storage;

    public WebConfig(ImageStorage storage) { this.storage = storage; }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry r) {
        r.addResourceHandler("/uploads/**")
                .addResourceLocations(storage.dir().toUri().toString())
                .setCacheControl(CacheControl.maxAge(7, TimeUnit.DAYS));
    }
}
