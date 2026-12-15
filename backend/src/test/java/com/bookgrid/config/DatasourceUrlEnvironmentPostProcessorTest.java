package com.bookgrid.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.env.MockEnvironment;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class DatasourceUrlEnvironmentPostProcessorTest {

    private final DatasourceUrlEnvironmentPostProcessor postProcessor = new DatasourceUrlEnvironmentPostProcessor();

    @Test
    void leavesJdbcUrlUnchanged() {
        var result = DatasourceUrlEnvironmentPostProcessor.normalize("jdbc:postgresql://localhost:5432/bookgrid_db");
        assertEquals("jdbc:postgresql://localhost:5432/bookgrid_db", result.jdbcUrl());
        assertNull(result.username());
        assertNull(result.password());
    }

    @Test
    void normalizesPostgresqlUriAndExtractsCredentials() {
        var result = DatasourceUrlEnvironmentPostProcessor.normalize(
                "postgresql://neondb_owner:p%40ss+word@ep-cool.us-east-2.aws.neon.tech/neondb?sslmode=require");
        assertEquals("jdbc:postgresql://ep-cool.us-east-2.aws.neon.tech/neondb?sslmode=require", result.jdbcUrl());
        assertEquals("neondb_owner", result.username());
        assertEquals("p@ss+word", result.password());
    }

    @Test
    void normalizesShortPostgresSchemeWithPort() {
        var result = DatasourceUrlEnvironmentPostProcessor.normalize(
                "postgres://user:secret@db.example.com:5433/appdb");
        assertEquals("jdbc:postgresql://db.example.com:5433/appdb", result.jdbcUrl());
        assertEquals("user", result.username());
        assertEquals("secret", result.password());
    }

    @Test
    void stripsCredentialsFromAlreadyJdbcPrefixedNeonUri() {
        var result = DatasourceUrlEnvironmentPostProcessor.normalize(
                "jdbc:postgresql://user:secret@ep-cool.neon.tech/neondb?sslmode=require");
        assertEquals("jdbc:postgresql://ep-cool.neon.tech/neondb?sslmode=require", result.jdbcUrl());
        assertEquals("user", result.username());
        assertEquals("secret", result.password());
    }

    @Test
    void postProcessRespectsExplicitDbUsernameAndFallsBackFromBlankDbUrl() {
        MockEnvironment env = new MockEnvironment();
        env.getPropertySources().addFirst(new MapPropertySource("testEnv", Map.of(
                "DB_URL", "   ",
                "DATABASE_URL", "postgresql://uri_user:uri_pass@host.neon.tech/neondb?sslmode=require",
                "DB_USERNAME", "explicit_user"
        )));
        env.setProperty("spring.datasource.username", "${DB_USERNAME:postgres}");
        env.setProperty("spring.datasource.password", "${DB_PASSWORD:bookgrid_password}");

        postProcessor.postProcessEnvironment(env, new SpringApplication());

        assertEquals("jdbc:postgresql://host.neon.tech/neondb?sslmode=require",
                env.getProperty("spring.datasource.url"));
        assertEquals("explicit_user", env.getProperty("spring.datasource.username"));
        assertEquals("uri_pass", env.getProperty("spring.datasource.password"));
    }
}
