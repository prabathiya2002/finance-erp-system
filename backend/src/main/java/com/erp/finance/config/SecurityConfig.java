package com.erp.finance.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .httpBasic(httpBasic -> httpBasic.realmName("ERP Finance"))
            .headers(headers -> headers
                .frameOptions(frame -> frame.sameOrigin())
            )
            .authorizeHttpRequests(auth -> auth
                // H2 Console access
                .requestMatchers("/h2-console/**").permitAll()
                // Auth bootstrap/sign-up flow
                .requestMatchers(HttpMethod.GET, "/api/auth/bootstrap-status").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/signup").permitAll()
                // Read-only endpoints - all roles can access
                .requestMatchers(HttpMethod.GET, "/api/accounts/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/journals/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/gl/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/auth/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/ap/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/ar/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/fixed-assets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                .requestMatchers(HttpMethod.GET, "/api/reports/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT", "ASSISTANT_ACCOUNTANT", "ACCOUNT_EXECUTIVE")
                // User management - only SYSTEM_ADMIN can access
                .requestMatchers("/api/users/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN")
                // Write endpoints - ACCOUNTANT and SYSTEM_ADMIN can access
                .requestMatchers(HttpMethod.POST, "/api/accounts/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/accounts/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/accounts/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.POST, "/api/journals/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/journals/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/journals/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.POST, "/api/ap/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/ap/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/ap/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.POST, "/api/ar/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/ar/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/ar/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.POST, "/api/fixed-assets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/fixed-assets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/fixed-assets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.POST, "/api/budgets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.PUT, "/api/budgets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                .requestMatchers(HttpMethod.DELETE, "/api/budgets/**").hasAnyRole("ADMIN", "SYSTEM_ADMIN", "ACCOUNTANT")
                // Any other request requires authentication
                .anyRequest().authenticated()
            );
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:4200"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
