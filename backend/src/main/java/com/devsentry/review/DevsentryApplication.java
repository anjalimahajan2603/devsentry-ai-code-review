package com.devsentry.review;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class DevsentryApplication {

    public static void main(String[] args) {
        SpringApplication.run(DevsentryApplication.class, args);
    }
}
