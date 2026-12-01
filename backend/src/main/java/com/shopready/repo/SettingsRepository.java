package com.shopready.repo;

import com.shopready.model.StoreSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SettingsRepository extends JpaRepository<StoreSettings, Long> {}
