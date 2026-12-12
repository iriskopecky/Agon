package com.iriskopecky.agon.services;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Configuration
public class BattleExecutorConfig {
    public static final int MAX_BATTLE_THREADS = 3;

    @Bean(destroyMethod = "shutdown")
    public ExecutorService battleExecutor() {
        return Executors.newFixedThreadPool(MAX_BATTLE_THREADS);
    }
}
