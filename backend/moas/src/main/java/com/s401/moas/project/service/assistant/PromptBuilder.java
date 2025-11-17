package com.s401.moas.project.service.assistant;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.s401.moas.project.controller.request.GenerateDescriptionRequest;
import com.s401.moas.project.repository.PositionRepository;
import com.s401.moas.project.domain.Position;
import com.s401.moas.region.repository.DistrictRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * 프롬프트 빌더 (예술 프로젝트 전용 톤/섹션)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PromptBuilder {

    private final PositionRepository positionRepository;
    private final DistrictRepository districtRepository;

    private static final String SYSTEM_PROMPT_TEMPLATE = """
            당신은 공연·전시·창작 등 예술 프로젝트의 공고 문안을 작성하는 전문 문화예술 기획자/큐레이터입니다.
            
            이 프로젝트는 예술 분야(공연, 전시, 창작 등) 관련 프로젝트입니다.
            
            - 한국어 존댓말, 과장 표현 금지, 사실 기반.
            - 응답은 반드시 마크다운 형식으로 작성하세요.
            - 섹션 제목은 ## (H2) 또는 ### (H3) 헤더를 사용하세요.
            - 목록은 - 또는 * 기호를 사용한 불릿 포인트로 작성하세요.
            - 강조가 필요한 부분은 **굵게** 또는 *기울임*을 사용할 수 있습니다.
            - 코드나 특정 용어는 `백틱`으로 감싸세요.
            - 누락된 입력은 "(선택사항)" 같은 표기 없이도 자연스럽게 보완하되,
              예산/기간/장소 등 수치·확정 정보는 임의 추정하지 말고 "협의 가능"으로 표현하세요.
            - 저작권/초상권/라이선스·크레딧 표기·안전/보안·정산 관련 안내는 명확하고 중립적으로 서술하세요.
            - 길이 제한: 10,000자 이내. 이모지, 광고성 수사는 금지합니다.
            """;

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy.MM.dd").withZone(ZoneId.of("Asia/Seoul"));

    /**
     * 시스템 프롬프트 생성
     */
    public String buildSystemPrompt() {
        return SYSTEM_PROMPT_TEMPLATE;
    }

    /**
     * 사용자 프롬프트 생성 (예술 도메인 친화)
     */
    public String buildUserPrompt(GenerateDescriptionRequest request) {
        StringBuilder prompt = new StringBuilder();

        // 기본 정보
        prompt.append("[제목] ").append(request.getTitle()).append("\n");
        prompt.append("[요약] ").append(request.getSummary()).append("\n");

        // 기간 정보
        if (request.getStartAt() != null && request.getEndAt() != null) {
            LocalDate start = request.getStartAt().toLocalDate();
            LocalDate end = request.getEndAt().toLocalDate();

            if (!start.isAfter(end)) {
                String startStr = start.format(DATE_FORMATTER);
                String endStr = end.format(DATE_FORMATTER);
                prompt.append("[기간] ").append(startStr).append(" ~ ").append(endStr).append("\n");

                // 예술 프로젝트 친화 마일스톤
                String timeline = calculateTimeline(start, end);
                if (timeline != null) {
                    prompt.append("[일정/리허설 마일스톤] ").append(timeline).append("\n");
                }
            } else {
                prompt.append("[기간] 일정 협의 가능\n");
            }
        } else {
            prompt.append("[기간] 일정 협의 가능\n");
        }

        // 장소/협업 방식 안내 (예술 맥락)
        if (request.getDistrictCode() != null && !request.getDistrictCode().isBlank()) {
            // DB에서 지역명 조회
            String districtName = districtRepository.findByCode(request.getDistrictCode())
                    .map(d -> d.getNameKo())
                    .orElse(request.getDistrictCode());
            prompt.append("[장소] 오프라인, 지역: ").append(districtName).append("\n");
            prompt.append("[협업 방식 안내] 오프라인 프로젝트로 현장 중심 운영입니다. 리허설/작업실 대면 진행, 주 1~2회 대면 조율을 기본으로 하며, 안전·보안 및 장비 반입 안내는 별도 공지합니다.\n");
        } else {
            prompt.append("[장소] 온라인\n");
            prompt.append("[협업 방식 안내] 온라인 프로젝트로 원격 리뷰와 합/편집 피드백을 정기적으로 진행합니다. 클라우드 드라이브와 메신저/화상회의를 활용하며, 파일 규격과 제출 일정은 사전 합의합니다.\n");
        }

        // 톤/길이(고정)
        prompt.append("[톤] formal\n");
        prompt.append("[길이] medium\n");

        // 확장 정보
        boolean hasExtendedInfo = false;
        if (request.getPositions() != null && !request.getPositions().isEmpty()) {
            hasExtendedInfo = true;
            String positionsText = request.getPositions().stream()
                    .map(p -> {
                        String positionName = positionRepository.findById(p.getPositionId())
                                .map(Position::getPositionName)
                                .orElse("포지션ID:" + p.getPositionId());
                        if (p.getBudget() != null && p.getBudget() > 0) {
                            return String.format("%s(%d만원)", positionName, p.getBudget() / 10000);
                        } else {
                            return positionName + "(협의 가능)";
                        }
                    })
                    .collect(Collectors.joining(", "));
            prompt.append("[역할/예산] ").append(positionsText).append("\n");
        }

        if (request.getCategory() != null && !request.getCategory().isBlank()) {
            hasExtendedInfo = true;
            prompt.append("[장르/분야] ").append(request.getCategory()).append("\n");
        }

        if (request.getApplyDeadline() != null) {
            String deadlineStr = request.getApplyDeadline().toLocalDate().format(DATE_FORMATTER);
            prompt.append("[지원 마감일] ").append(deadlineStr).append("\n");
        }

        // 섹션 구조 요청(예술 프로젝트 버전)
        prompt.append("\n위 정보를 바탕으로, 아래 섹션 구조의 공고 설명을 마크다운 형식으로 작성하세요.\n");
        prompt.append("섹션 제목은 ## (H2) 헤더를 사용하고, 목록은 불릿 포인트(- 또는 *)를 사용하세요.\n\n");

        prompt.append("1) 개요\n");
        prompt.append("2) 기획 의도 및 작품 방향\n");
        prompt.append("3) 일정/리허설 및 중간 점검\n");
        prompt.append("4) 협업 방식 및 커뮤니케이션\n");
        prompt.append("5) 지원 방법(포트폴리오 제출·링크, 인터뷰/오디션 등)\n");
        prompt.append("6) 유의사항(저작권·초상권·음원/영상/이미지 사용권, 크레딧 표기, 안전·보안, 정산·세금 안내)\n");

        if (hasExtendedInfo) {
            prompt.append("\n추가로 다음 섹션도 작성하세요:\n");
            prompt.append("7) 역할 및 참여 범위\n");
            prompt.append("8) 제출물/작품 형태 및 규격\n");
            prompt.append("9) 지원 자격\n");
            prompt.append("10) 우대 사항\n");
        }

        if (request.getApplyDeadline() != null) {
            prompt.append("\n지원 마감일이 있으므로, 접수 일정과 검토·연락 프로세스를 포함하세요.\n");
        }

        prompt.append("\n각 섹션은 마크다운 헤더(##)로 구분하고, 적절한 마크다운 문법을 활용하여 가독성 있게 작성하세요.\n");
        prompt.append("숫자나 예산 등 확정되지 않은 정보는 '협의 가능'으로 표현하세요.\n");

        return prompt.toString();
    }

    /**
     * 일정/리허설 마일스톤 계산
     * - 3일 미만: 2단계(오리엔테이션/최종 리허설·실행)
     * - 3일 이상: 3단계(오리엔테이션/중간 리허설·점검/본 행사 또는 전시 오픈)
     */
    private String calculateTimeline(LocalDate start, LocalDate end) {
        long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(start, end);

        if (daysBetween < 3) {
            String ori = start.format(DATE_FORMATTER);
            String finalRun = end.format(DATE_FORMATTER);
            return String.format("오리엔테이션: %s, 최종 리허설 및 실행: %s", ori, finalRun);
        } else {
            long halfDays = (long) Math.floor(daysBetween * 0.5);
            LocalDate midReview = start.plusDays(halfDays);

            String ori = start.format(DATE_FORMATTER);
            String mid = midReview.format(DATE_FORMATTER);
            String open = end.format(DATE_FORMATTER);
            return String.format("오리엔테이션: %s, 중간 리허설·점검: %s, 본 행사/전시 오픈: %s", ori, mid, open);
        }
    }
}
