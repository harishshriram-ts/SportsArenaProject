package com.sportsarena;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SportsArenaApplication {
    public static void main(String[] args) {
        SpringApplication.run(SportsArenaApplication.class, args);
    }
}
