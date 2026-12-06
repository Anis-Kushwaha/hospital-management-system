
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
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/patients/login").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/appointments").permitAll()

                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/appointments/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/appointments/admin").hasRole("ADMIN")
                        .requestMatchers("/api/patient/bills/admin").hasRole("ADMIN")

                        .requestMatchers("/api/doctors/**").hasRole("DOCTOR")
                        .requestMatchers("/api/patients/**").hasRole("PATIENT")

                        // Allow payment endpoints for the college demo
                        .requestMatchers("/api/patient/payments/**").permitAll()

                        .requestMatchers("/api/patient/**").hasRole("PATIENT")

                        .anyRequest().denyAll()
                )

                .httpBasic(Customizer.withDefaults())
                .formLogin(form -> form.disable());

        return http.build();
    }
}
