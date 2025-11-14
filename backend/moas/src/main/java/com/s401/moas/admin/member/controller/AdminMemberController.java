package com.s401.moas.admin.member.controller;

import com.s401.moas.admin.member.controller.response.MemberListResponse;
import com.s401.moas.admin.member.service.AdminMemberService;
import com.s401.moas.admin.member.service.dto.MemberListDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/api/members")
@RequiredArgsConstructor
public class AdminMemberController implements AdminMemberControllerSpec {

    private final AdminMemberService adminMemberService;

    @GetMapping
    @Override
    public ResponseEntity<MemberListResponse> getMembers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "desc") String order,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "20") Integer size
    ) {
        MemberListDto dto = adminMemberService.getMembers(role, keyword, order, page, size);
        MemberListResponse response = MemberListResponse.from(dto);
        return ResponseEntity.ok(response);
    }
}