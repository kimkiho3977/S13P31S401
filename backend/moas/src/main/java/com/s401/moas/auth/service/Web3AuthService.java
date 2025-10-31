package com.s401.moas.auth.service;

import com.nimbusds.jwt.JWTClaimsSet;
import com.s401.moas.auth.Web3AuthIdTokenVerifier;
import com.s401.moas.auth.service.dto.Web3AuthMemberInfo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class Web3AuthService {

    private final Web3AuthIdTokenVerifier verifier;

    public Web3AuthMemberInfo parseIdToken(String idToken) {
        JWTClaimsSet claims = verifier.verify(idToken);

        String memberExternalId = getStringClaim(claims, "userId");
        String grouped = getStringClaim(claims, "groupedAuthConnectionId");
        if (grouped == null) {
            Object ac = claims.getClaim("authConnection");
            grouped = ac == null ? null : ac.toString();
        }
        String provider = resolveProvider(grouped);

        String walletAddress = extractWalletPublicKey(claims);

        return new Web3AuthMemberInfo(memberExternalId, provider, walletAddress);
    }

    private String extractWalletPublicKey(JWTClaimsSet claims) {
        Object walletsObj = claims.getClaim("wallets");
        if (walletsObj instanceof List<?> wallets) {
            for (Object w : wallets) {
                if (w instanceof Map<?, ?> m) {
                    Object pub = m.get("public_key");
                    if (pub != null) return pub.toString();
                }
            }
        }
        return null;
    }

    private String resolveProvider(String grouped) {
        if (grouped == null) return "unknown";
        String g = grouped.toLowerCase();
        if (g.contains("google")) return "google";
        if (g.contains("kakao")) return "kakao";
        if (g.contains("apple")) return "apple";
        return "unknown";
    }

    private String getStringClaim(JWTClaimsSet claims, String name) {
        Object v = claims.getClaim(name);
        return v == null ? null : v.toString();
    }
}


