package com.sabkonaukri.controller;

import com.sabkonaukri.domain.entity.Company;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.repository.CompanyRepository;
import com.sabkonaukri.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public CompanyController(CompanyRepository companyRepository, UserRepository userRepository) {
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Company>> getAllCompanies() {
        return ResponseEntity.ok(companyRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Company> getCompanyById(@PathVariable Long id) {
        return companyRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createCompany(
            @RequestBody Company company,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (user.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can create companies.");
        }

        if (company.getName() == null || company.getName().isBlank()) {
            return ResponseEntity.badRequest().body("Company name is required.");
        }

        company.setName(company.getName().trim());
        company.setDescription(trimToNull(company.getDescription()));
        company.setIndustry(trimToNull(company.getIndustry()));
        company.setLocation(trimToNull(company.getLocation()));
        company.setWebsite(trimToNull(company.getWebsite()));
        company.setLogoUrl(trimToNull(company.getLogoUrl()));
        company.setSize(trimToNull(company.getSize()));

        return ResponseEntity.ok(companyRepository.save(company));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
