package com.s401.moas.admin.inquiry.controller.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Schema(description = "문의 작성 요청")
public class CreateInquiryRequest {

    @NotBlank(message = "제목은 필수입니다")
    @Size(max = 200, message = "제목은 최대 200자입니다")
    @Schema(description = "문의 제목", example = "결제 관련 문의드립니다")
    private String title;

    @NotBlank(message = "내용은 필수입니다")
    @Schema(description = "문의 내용", example = "결제 진행 중 오류가 발생했습니다. 확인 부탁드립니다.")
    private String content;
}
