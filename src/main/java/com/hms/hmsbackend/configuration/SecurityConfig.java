
package com.hms.hmsbackend.configuration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public UserDetailsService userDetailsService(
            PasswordEncoder passwordEncoder,

            @Value("${hms.security.admin.username}") String adminUsername,
            @Value("${hms.security.admin.password}") String adminPassword,

            @Value("${hms.security.doctor.username}") String doctorUsername,
            @Value("${hms.security.doctor.password}") String doctorPassword,

            @Value("${hms.security.patient.username}") String patientUsername,
            @Value("${hms.security.patient.password}") String patientPassword
    ) {
        return new InMemoryUserDetailsManager(

                User.withUsername(adminUsername)
                        .password(passwordEncoder.encode(adminPassword))
                        .roles("ADMIN")
                        .build(),

                User.withUsername(doctorUsername)
                        .password(passwordEncoder.encode(doctorPassword))
                        .roles("DOCTOR")
                        .build(),

                User.withUsername(patientUsername)
                        .password(passwordEncoder.encode(patientPassword))
                        .roles("PATIENT")
                        .build()
        );
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())

                .authorizeHttpRequests(auth -> auth

                        // Allow CORS preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Public login endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/patients/login").permitAll()

                        // Public appointment booking
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/appointments"
                        ).permitAll()

                        // Admin endpoints
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/appointments/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/appointments/admin").hasRole("ADMIN")
                        .requestMatchers("/api/patient/bills/admin").hasRole("ADMIN")

                        // Doctor endpoints
                        .requestMatchers("/api/doctors/**").hasRole("DOCTOR")

                        // Patient endpoints
                        .requestMatchers("/api/patients/**").hasRole("PATIENT")
                        .requestMatchers("/api/patient/**").hasRole("PATIENT")

                        // Block endpoints not explicitly configured
                        .anyRequest().denyAll()
                )

                .httpBasic(Customizer.withDefaults())
                .formLogin(form -> form.disable());

        return http.build();
    }
}
