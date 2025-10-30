package com.s401.moas.auth;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.nimbusds.jwt.proc.ConfigurableJWTProcessor;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;

import java.net.URL;
import java.util.Date;

public class Web3AuthIdTokenVerifier {
    private final String expectedIssuer;
    private final String expectedAud;
    private final ConfigurableJWTProcessor<SecurityContext> processor;

    public Web3AuthIdTokenVerifier(String issuer, String audience) throws Exception {
        this.expectedIssuer = issuer;
        this.expectedAud = audience;

        URL jwksUrl = new URL(issuer + "/.well-known/jwks.json");
        JWKSource<SecurityContext> jwkSource = new RemoteJWKSet<>(jwksUrl);
        JWSVerificationKeySelector<SecurityContext> selector =
                new JWSVerificationKeySelector<>(JWSAlgorithm.ES256, jwkSource);

        DefaultJWTProcessor<SecurityContext> p = new DefaultJWTProcessor<>();
        p.setJWSKeySelector(selector);
        this.processor = p;
    }

    public JWTClaimsSet verify(String idToken) {
        try {
            var claims = processor.process(SignedJWT.parse(idToken), null);

            // 표준 검증
            if (!expectedIssuer.equals(claims.getIssuer())) throw new IllegalArgumentException("bad iss");
            if (claims.getExpirationTime() == null || new Date().after(claims.getExpirationTime()))
                throw new IllegalArgumentException("expired");
            if (!claims.getAudience().contains(expectedAud))
                throw new IllegalArgumentException("bad aud");

            // (선택) nonce 검증 필요하면 여기서 비교
            return claims;
        } catch (Exception e) {
            throw new IllegalArgumentException("idToken verify failed: " + e.getMessage(), e);
        }
    }
}