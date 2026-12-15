package com.bookgrid.config;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.context.config.ConfigDataEnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Normalizes PostgreSQL connection strings (e.g. Neon/Render {@code postgresql://} or
 * {@code postgres://} URIs) into a valid {@code jdbc:postgresql://} datasource URL and extracts
 * embedded credentials when separate username/password env vars are not set.
 */
public class DatasourceUrlEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    private static final String PROPERTY_SOURCE_NAME = "bookgridDatasourceNormalization";
    private static final String DEFAULT_LOCAL_JDBC_URL = "jdbc:postgresql://localhost:5432/bookgrid_db";

    @Override
    public int getOrder() {
        return ConfigDataEnvironmentPostProcessor.ORDER + 1;
    }

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String rawUrl = firstNonBlank(
                environment.getProperty("spring.datasource.url"),
                environment.getProperty("DB_URL"),
                environment.getProperty("DATABASE_URL")
        );

        if (!StringUtils.hasText(rawUrl)) {
            rawUrl = DEFAULT_LOCAL_JDBC_URL;
        }

        NormalizedDatasource normalized = normalize(rawUrl);
        Map<String, Object> overrides = new LinkedHashMap<>();
        overrides.put("spring.datasource.url", normalized.jdbcUrl());

        if (StringUtils.hasText(normalized.username())
                && !hasNonBlankAny(environment, "DB_USERNAME", "SPRING_DATASOURCE_USERNAME")) {
            overrides.put("spring.datasource.username", normalized.username());
        }
        if (normalized.password() != null
                && !hasNonBlankAny(environment, "DB_PASSWORD", "SPRING_DATASOURCE_PASSWORD")) {
            overrides.put("spring.datasource.password", normalized.password());
        }

        environment.getPropertySources().addFirst(new MapPropertySource(PROPERTY_SOURCE_NAME, overrides));
    }

    static NormalizedDatasource normalize(String rawUrl) {
        String trimmed = rawUrl.trim();

        boolean hadJdbcPrefix = trimmed.regionMatches(true, 0, "jdbc:", 0, 5);
        String withoutJdbc = hadJdbcPrefix ? trimmed.substring(5) : trimmed;

        if (!startsWithPostgresScheme(withoutJdbc)) {
            return new NormalizedDatasource(trimmed, null, null);
        }

        String canonicalSchemeUrl = normalizeSchemeToPostgresql(withoutJdbc);
        URI uri;
        try {
            uri = URI.create(canonicalSchemeUrl);
        } catch (IllegalArgumentException ex) {
            return new NormalizedDatasource(fallbackPrefix(trimmed), null, null);
        }

        String host = uri.getHost();
        if (!StringUtils.hasText(host)) {
            return new NormalizedDatasource(fallbackPrefix(trimmed), null, null);
        }

        StringBuilder jdbcUrl = new StringBuilder("jdbc:postgresql://").append(host);
        if (uri.getPort() != -1) {
            jdbcUrl.append(':').append(uri.getPort());
        }
        if (uri.getRawPath() != null) {
            jdbcUrl.append(uri.getRawPath());
        }
        if (StringUtils.hasText(uri.getRawQuery())) {
            jdbcUrl.append('?').append(uri.getRawQuery());
        }

        String username = null;
        String password = null;
        String rawUserInfo = uri.getRawUserInfo();
        if (StringUtils.hasText(rawUserInfo)) {
            String[] parts = rawUserInfo.split(":", 2);
            username = decodePercent(parts[0]);
            if (parts.length == 2) {
                password = decodePercent(parts[1]);
            }
        }

        return new NormalizedDatasource(jdbcUrl.toString(), username, password);
    }

    private static boolean startsWithPostgresScheme(String url) {
        return url.regionMatches(true, 0, "postgresql://", 0, 13)
                || url.regionMatches(true, 0, "postgres://", 0, 11);
    }

    private static String normalizeSchemeToPostgresql(String url) {
        if (url.regionMatches(true, 0, "postgres://", 0, 11)) {
            return "postgresql://" + url.substring(11);
        }
        return "postgresql://" + url.substring(13);
    }

    private static String fallbackPrefix(String trimmed) {
        if (trimmed.regionMatches(true, 0, "jdbc:postgres://", 0, 16)) {
            return "jdbc:postgresql://" + trimmed.substring(16);
        }
        if (trimmed.regionMatches(true, 0, "jdbc:", 0, 5)) {
            return trimmed;
        }
        if (trimmed.regionMatches(true, 0, "postgres://", 0, 11)) {
            return "jdbc:postgresql://" + trimmed.substring(11);
        }
        if (trimmed.regionMatches(true, 0, "postgresql://", 0, 13)) {
            return "jdbc:" + trimmed;
        }
        return trimmed;
    }

    private static String decodePercent(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }

    private static String firstNonBlank(String... values) {
        for (String value : values) {
            if (StringUtils.hasText(value)) {
                return value;
            }
        }
        return null;
    }

    private static boolean hasNonBlankAny(ConfigurableEnvironment env, String... keys) {
        for (String key : keys) {
            if (StringUtils.hasText(env.getProperty(key))) {
                return true;
            }
        }
        return false;
    }

    record NormalizedDatasource(String jdbcUrl, String username, String password) {
    }
}
