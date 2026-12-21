package com.jandrishti;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class JandrishtiBackendApplication {
	public static void main(String[] args) {
		SpringApplication.run(JandrishtiBackendApplication.class, args);
		System.out.println("Server Started Successfully");
	}
}
