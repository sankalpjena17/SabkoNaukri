package com.sabkonaukri.dto.response;

public class AuthenticationResponse {

    private String token;
    private String email;
    private String fullName;
    private String role;

    public AuthenticationResponse() {
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    // Manual Builder
    public static AuthenticationResponseBuilder builder() {
        return new AuthenticationResponseBuilder();
    }

    public static class AuthenticationResponseBuilder {
        private AuthenticationResponse response = new AuthenticationResponse();

        public AuthenticationResponseBuilder token(String token) {
            response.setToken(token);
            return this;
        }

        public AuthenticationResponseBuilder email(String email) {
            response.setEmail(email);
            return this;
        }

        public AuthenticationResponseBuilder fullName(String fullName) {
            response.setFullName(fullName);
            return this;
        }

        public AuthenticationResponseBuilder role(String role) {
            response.setRole(role);
            return this;
        }

        public AuthenticationResponse build() {
            return response;
        }
    }
}
