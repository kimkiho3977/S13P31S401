package com.s401.moas.contract.service.assistant;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule; // LocalDateTime 파싱을 위해 필요
import com.s401.moas.contract.controller.response.GenerateContractResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class ContractResponseParser {

    private final ObjectMapper objectMapper;

    public ContractResponseParser() {
        this.objectMapper = new ObjectMapper();
        // LocalDateTime 필드를 ISO-8601 형식 문자열에서 파싱할 수 있도록 모듈 등록
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    public GenerateContractResponse parseResponse(String rawJsonResponse) {
        if (rawJsonResponse == null || rawJsonResponse.trim().isEmpty()) {
            log.warn("LLM 응답이 비어있습니다. 폴백 응답을 생성합니다.");
            return getFallbackResponse();
        }

        try {
            // 1. LLM이 JSON 코드 블록(```json ... ```)으로 감싸서 응답하는 경우를 대비해 순수 JSON만 추출
            String pureJson = extractJson(rawJsonResponse);

            // 2. JSON 문자열을 DTO 객체로 변환
            return objectMapper.readValue(pureJson, GenerateContractResponse.class);

        } catch (JsonProcessingException e) {
            log.error("LLM 응답 JSON 파싱에 실패했습니다. rawResponse: {}", rawJsonResponse, e);
            // JSON 파싱 실패 시, 최소한 description이라도 보여주려는 시도
            return getFallbackWithRawText(rawJsonResponse);
        }
    }

    private String extractJson(String text) {
        // ```json 이나 ```로 시작하고 끝나는 부분을 제거
        String cleaned = text.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.substring(7);
        }
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3);
        }
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3);
        }
        return cleaned.trim();
    }

    private GenerateContractResponse getFallbackResponse() {
        return GenerateContractResponse.builder()
                .title("계약서 생성 실패")
                .description("계약서 초안 생성에 실패했습니다. 잠시 후 다시 시도해주세요.")
                .build();
    }

    private GenerateContractResponse getFallbackWithRawText(String rawText) {
        // JSON 파싱은 실패했지만, LLM이 생성한 텍스트라도 보여주기 위한 폴백
        return GenerateContractResponse.builder()
                .title("계약서 초안 (파싱 실패)")
                .description("아래는 AI가 생성한 원본 텍스트입니다. 형식에 오류가 있을 수 있습니다.\n\n" + rawText)
                .build();
    }
}