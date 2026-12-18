package com.vcation.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.Map;

@RestController
public class HealthController {
    private final DataSource dataSource;

    public HealthController(DataSource dataSource) { this.dataSource=dataSource; }

    @GetMapping("/api/v1/health")
    public Map<String,String> health() {
        try(var connection=dataSource.getConnection()) {
            if(!connection.isValid(2)) throw new SQLException("Database connection validation failed.");
            return Map.of("status","ok","service","vcation-api","database","connected");
        } catch(SQLException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Database connection is unavailable.");
        }
    }
}
