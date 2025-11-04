package com.s401.moas.member.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "member")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @Column(name = "nickname", nullable = false, length = 50)
    private String nickname;

    @Lob
    @Column(name = "biography", columnDefinition = "TEXT")
    private String biography;

    @Column(name = "email", nullable = true, length = 254)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider", nullable = false, length = 10)
    private OAuthProvider provider;

    @Column(name = "provider_id", nullable = false, length = 128)
    private String providerId;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(name = "profile_image_url", length = 512)
    private String profileImageUrl;

    @Column(name = "wallet_address", length = 128)
    private String walletAddress;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 10)
    private MemberRole role;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Builder
    public Member(String nickname, String biography, String email, OAuthProvider provider,
                  String providerId, String phoneNumber, String profileImageUrl,
                  String walletAddress, MemberRole role) {
        this.nickname = nickname;
        this.biography = biography;
        this.email = email;
        this.provider = provider;
        this.providerId = providerId;
        this.phoneNumber = phoneNumber;
        this.profileImageUrl = profileImageUrl;
        this.walletAddress = walletAddress;
        this.role = role != null ? role : MemberRole.PENDING;
    }

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        if (this.role == null) {
            this.role = MemberRole.PENDING;
        }
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * 회원 탈퇴 처리 (Soft Delete)
     * deletedAt 필드를 현재 시각으로 설정합니다.
     */
    public void delete() {
        this.deletedAt = LocalDateTime.now();
    }
}
