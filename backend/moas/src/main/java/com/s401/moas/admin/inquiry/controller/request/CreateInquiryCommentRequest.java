package com.s401.moas.admin.inquiry.controller.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@Schema(description = "댓글 작성 요청")
public class CreateInquiryCommentRequest {

    @NotBlank(message = "내용은 필수입니다")
    @Schema(description = "댓글 내용", example = "추가 문의드립니다.")
    private String content;
}
