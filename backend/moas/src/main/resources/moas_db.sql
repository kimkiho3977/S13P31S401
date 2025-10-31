-- -----------------------------------------------------
-- Schema moas_db
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `moas_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
USE `moas_db` ;

-- -----------------------------------------------------
-- Table `moas_db`.`action_log`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`action_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '로그 ID',
  `related_id` BIGINT UNSIGNED NOT NULL COMMENT '관련 ID',
  `action_type` VARCHAR(50) NOT NULL COMMENT '액션 타입',
  `actor_member_id` INT UNSIGNED NULL DEFAULT NULL COMMENT '수행자 회원 ID',
  `details` JSON NULL DEFAULT NULL COMMENT '상세 정보 (JSON)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`id`),
  INDEX `idx_action_log_related_id` (`related_id` ASC) VISIBLE,
  INDEX `idx_action_log_actor_id` (`actor_member_id` ASC) VISIBLE,
  INDEX `idx_action_log_type` (`action_type` ASC, `created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '액션 로그';


-- -----------------------------------------------------
-- Table `moas_db`.`admin`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`admin` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '관리자 ID',
  `login_id` VARCHAR(50) NOT NULL COMMENT '로그인 ID',
  `password_hash` VARCHAR(255) NOT NULL COMMENT '비밀번호 해시',
  `name` VARCHAR(50) NOT NULL COMMENT '관리자명',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_admin_login_id` (`login_id` ASC) VISIBLE,
  INDEX `idx_admin_deleted_at` (`deleted_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '관리자';


-- -----------------------------------------------------
-- Table `moas_db`.`bank`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`bank` (
  `code` VARCHAR(20) NOT NULL COMMENT '은행 코드',
  `name` VARCHAR(100) NOT NULL COMMENT '은행명',
  PRIMARY KEY (`code`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '은행 코드 마스터';


-- -----------------------------------------------------
-- Table `moas_db`.`category`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`category` (
  `id` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '카테고리 ID',
  `category_name` VARCHAR(30) NOT NULL COMMENT '카테고리명',
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '직무 카테고리';


-- -----------------------------------------------------
-- Table `moas_db`.`chat_member`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`chat_member` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '채팅 멤버 ID',
  `chatroom_id` BIGINT UNSIGNED NOT NULL COMMENT '채팅방 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '참여일시',
  `left_at` DATETIME NULL DEFAULT NULL COMMENT '퇴장일시',
  `last_read_message_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT '마지막 읽은 메시지 ID',
  `is_blocked` TINYINT(1) NOT NULL DEFAULT '0' COMMENT '차단 여부',
  `is_valid` TINYINT(1) NOT NULL DEFAULT '1' COMMENT '유효 여부',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_chat_member` (`chatroom_id` ASC, `member_id` ASC, `left_at` ASC) VISIBLE,
  INDEX `idx_chat_member_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_chat_member_valid` (`chatroom_id` ASC, `is_valid` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '채팅방 참여자';


-- -----------------------------------------------------
-- Table `moas_db`.`chatmessage`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`chatmessage` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '메시지 ID',
  `chat_member_id` BIGINT UNSIGNED NOT NULL COMMENT '채팅 멤버 ID',
  `content` VARCHAR(500) NOT NULL COMMENT '메시지 내용',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  INDEX `idx_chatmessage_chat_member_id` (`chat_member_id` ASC) VISIBLE,
  INDEX `idx_chatmessage_created_at` (`created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '채팅 메시지';


-- -----------------------------------------------------
-- Table `moas_db`.`chatmessage_file`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`chatmessage_file` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '파일 ID',
  `message_id` BIGINT UNSIGNED NOT NULL COMMENT '메시지 ID',
  `file_url` VARCHAR(512) NOT NULL COMMENT '파일 URL',
  `original_file_name` VARCHAR(100) NOT NULL COMMENT '원본 파일명',
  `file_type` VARCHAR(100) NOT NULL COMMENT '파일 타입',
  `file_size` INT UNSIGNED NOT NULL COMMENT '파일 크기 (bytes)',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '업로드일시',
  PRIMARY KEY (`id`),
  INDEX `idx_chatmessage_file_message_id` (`message_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '채팅 메시지 파일';


-- -----------------------------------------------------
-- Table `moas_db`.`chatroom`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`chatroom` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '채팅방 ID',
  `project_id` INT UNSIGNED NULL DEFAULT NULL COMMENT '프로젝트 ID',
  `last_message_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT '마지막 메시지 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`id`),
  INDEX `idx_chatroom_project_id` (`project_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '채팅방';


-- -----------------------------------------------------
-- Table `moas_db`.`contract`
-- -----------------------------------------------------

CREATE TABLE IF NOT EXISTS `moas_db`.`contract` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '계약 ID',
  `project_id` INT UNSIGNED NOT NULL COMMENT '프로젝트 ID',
  `leader_member_id` INT UNSIGNED NOT NULL COMMENT '리더 회원 ID',
  `artist_member_id` INT UNSIGNED NOT NULL COMMENT '아티스트(계약자) 회원 ID',
  `title` VARCHAR(100) NOT NULL COMMENT '계약명',
  `description` TEXT NULL DEFAULT NULL COMMENT '계약 설명',
  `start_at` DATETIME NOT NULL COMMENT '계약 시작일',
  `end_at` DATETIME NOT NULL COMMENT '계약 종료일',
  `status` ENUM(
      'PENDING',              -- 아티스트 응답 대기
      'DECLINED',               -- 리더 응답 대기 (재제시/철회)
      'WITHDRAWN',              -- 협상 종료 (리더가 철회)
      'ARTIST_SIGNED',          -- 아티스트 서명 완료, 리더 서명/결제 대기
      'PAYMENT_PENDING',        -- 리더 결제 진행중
      'PAYMENT_COMPLETED',      -- 결제 완료, NFT 발행 대기
      'COMPLETED',              -- 모든 절차 완료 (최종 성공)
      'CANCELLATION_REQUESTED', -- 파기 요청됨
      'CANCELED'                -- 계약 파기됨 (최종 실패)
  ) NOT NULL DEFAULT 'PENDING' COMMENT '계약 상태',
  `total_amount` BIGINT UNSIGNED NOT NULL COMMENT '총 계약금액',
  `applied_fee_rate` DECIMAL(5,2) UNSIGNED NOT NULL COMMENT '적용된 수수료율 (%)',
  `leader_signature` VARCHAR(132) NULL DEFAULT NULL COMMENT '리더 EIP-712 오프체인 서명',
  `artist_signature` VARCHAR(132) NULL DEFAULT NULL COMMENT '아티스트 EIP-712 오프체인 서명',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  PRIMARY KEY (`id`),
  INDEX `idx_contract_project_id` (`project_id` ASC) VISIBLE,
  INDEX `idx_contract_leader_id` (`leader_member_id` ASC) VISIBLE,
  INDEX `idx_contract_artist_id` (`artist_member_id` ASC) VISIBLE,
  INDEX `idx_contract_status` (`status` ASC, `created_at` ASC) VISIBLE,
  INDEX `idx_contract_dates` (`start_at` ASC, `end_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 계약 (EIP-712 서명 포함)';


-- -----------------------------------------------------
-- Table `moas_db`.`contract_nft`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`contract_nft` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'NFT ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '계약 ID (온체인의 Token ID)',
  `mint_tx_hash` VARCHAR(66) NOT NULL COMMENT '민팅 트랜잭션 해시',
  `owner_member_id` INT UNSIGNED NOT NULL COMMENT '소유자 회원 ID',
  `quantity` TINYINT UNSIGNED NOT NULL DEFAULT '1' COMMENT '수량',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  INDEX `idx_nft_contract_id` (`contract_id` ASC) VISIBLE,
  INDEX `idx_nft_owner_id` (`owner_member_id` ASC) VISIBLE,
  INDEX `idx_nft_deleted_at` (`deleted_at` ASC) VISIBLE,
  UNIQUE INDEX `uk_nft_contract_owner` (`contract_id` ASC, `owner_member_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '계약 NFT';


-- -----------------------------------------------------
-- Table `moas_db`.`district`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`district` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '시군구 ID',
  `province_id` INT UNSIGNED NOT NULL COMMENT '시도 ID',
  `code` VARCHAR(10) NOT NULL COMMENT '시군구 코드',
  `name_ko` VARCHAR(50) NOT NULL COMMENT '시군구명',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_district_code` (`code` ASC) VISIBLE,
  INDEX `idx_district_province_id` (`province_id` ASC) VISIBLE,
  INDEX `idx_district_name` (`name_ko` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '시/군/구 마스터';


-- -----------------------------------------------------
-- Table `moas_db`.`fee_policy`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`fee_policy` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '정책 ID',
  `created_by` INT UNSIGNED NOT NULL COMMENT '생성자 관리자 ID',
  `fee_rate` DECIMAL(5,2) UNSIGNED NOT NULL COMMENT '수수료율 (%)',
  `start_at` DATETIME NOT NULL COMMENT '적용 시작일',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  PRIMARY KEY (`id`),
  INDEX `idx_fee_policy_start_at` (`start_at` DESC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '수수료 정책';


-- -----------------------------------------------------
-- Table `moas_db`.`inquiry`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`inquiry` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '문의 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `title` VARCHAR(200) NOT NULL COMMENT '제목',
  `content` TEXT NOT NULL COMMENT '내용',
  `status` ENUM('PENDING', 'ANSWERED', 'CLOSED') NOT NULL DEFAULT 'PENDING' COMMENT '문의 상태',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  PRIMARY KEY (`id`),
  INDEX `idx_inquiry_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_inquiry_status` (`status` ASC, `created_at` ASC) VISIBLE,
  FULLTEXT INDEX `ft_inquiry_title_content` (`title`, `content`) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '회원 문의';


-- -----------------------------------------------------
-- Table `moas_db`.`inquiry_comment`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`inquiry_comment` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '답변 ID',
  `inquiry_id` INT UNSIGNED NOT NULL COMMENT '문의 ID',
  `admin_id` INT UNSIGNED NULL DEFAULT NULL COMMENT '관리자 ID',
  `content` TEXT NOT NULL COMMENT '답변 내용',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  INDEX `idx_inquiry_comment_inquiry_id` (`inquiry_id` ASC) VISIBLE,
  INDEX `idx_inquiry_comment_admin_id` (`admin_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '문의 답변';


-- -----------------------------------------------------
-- Table `moas_db`.`inquiry_comment_file`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`inquiry_comment_file` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '파일 ID',
  `inquiry_comment_id` BIGINT UNSIGNED NOT NULL COMMENT '답변 ID',
  `stored_file_url` VARCHAR(512) NOT NULL COMMENT '저장된 파일 URL',
  `original_file_name` VARCHAR(100) NOT NULL COMMENT '원본 파일명',
  `file_type` VARCHAR(100) NOT NULL COMMENT '파일 타입',
  `file_size` INT UNSIGNED NOT NULL COMMENT '파일 크기 (bytes)',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '업로드일시',
  PRIMARY KEY (`id`),
  INDEX `idx_inquiry_comment_file_comment_id` (`inquiry_comment_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '문의 답변 첨부파일';


-- -----------------------------------------------------
-- Table `moas_db`.`inquiry_file`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`inquiry_file` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '파일 ID',
  `inquiry_id` INT UNSIGNED NOT NULL COMMENT '문의 ID',
  `stored_file_url` VARCHAR(512) NOT NULL COMMENT '저장된 파일 URL',
  `original_file_name` VARCHAR(100) NOT NULL COMMENT '원본 파일명',
  `file_type` VARCHAR(100) NOT NULL COMMENT '파일 타입',
  `file_size` INT UNSIGNED NOT NULL COMMENT '파일 크기 (bytes)',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '업로드일시',
  PRIMARY KEY (`id`),
  INDEX `idx_inquiry_file_inquiry_id` (`inquiry_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '문의 첨부파일';


-- -----------------------------------------------------
-- Table `moas_db`.`member`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`member` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '회원 ID',
  `nickname` VARCHAR(50) NOT NULL COMMENT '닉네임',
  `biography` TEXT NULL DEFAULT NULL COMMENT '자기소개',
  `email` VARCHAR(254) NOT NULL COMMENT '이메일',
  `provider` ENUM('GOOGLE', 'KAKAO') NOT NULL COMMENT 'OAuth 제공자',
  `provider_id` VARCHAR(128) NOT NULL COMMENT 'OAuth 제공자 ID',
  `phone_number` VARCHAR(20) NULL DEFAULT NULL COMMENT '전화번호',
  `profile_image_url` VARCHAR(512) NULL DEFAULT NULL COMMENT '프로필 이미지 URL',
  `wallet_address` VARCHAR(128) NULL DEFAULT NULL COMMENT '지갑 주소',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_member_email` (`email` ASC) VISIBLE,
  UNIQUE INDEX `uk_member_provider` (`provider` ASC, `provider_id` ASC) VISIBLE,
  INDEX `idx_member_deleted_at` (`deleted_at` ASC) VISIBLE,
  INDEX `idx_member_wallet_address` (`wallet_address` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '회원';


-- -----------------------------------------------------
-- Table `moas_db`.`member_bank`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`member_bank` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '계좌 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `bank_code` VARCHAR(20) NOT NULL COMMENT '은행 코드',
  `account_holder_name` VARCHAR(50) NOT NULL COMMENT '예금주명',
  `account_number_cipher` VARBINARY(64) NOT NULL COMMENT '암호화된 계좌번호',
  `account_number_iv` VARBINARY(16) NOT NULL COMMENT '암호화 IV',
  `account_last4` CHAR(4) NOT NULL COMMENT '계좌번호 뒤 4자리',
  `status` ENUM('PENDING', 'VERIFIED') NOT NULL DEFAULT 'PENDING' COMMENT '인증 상태',
  `verified_at` DATETIME NULL DEFAULT NULL COMMENT '인증일시',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  INDEX `idx_member_bank_status` (`member_id` ASC, `status` ASC) VISIBLE,
  INDEX `idx_member_bank_deleted_at` (`deleted_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '회원 계좌 정보';


-- -----------------------------------------------------
-- Table `moas_db`.`member_role`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`member_role` (
  `role_id` TINYINT UNSIGNED NOT NULL COMMENT '권한 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  PRIMARY KEY (`role_id`, `member_id`),
  INDEX `idx_member_role_member_id` (`member_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '회원-권한 매핑';


-- -----------------------------------------------------
-- Table `moas_db`.`notification`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`notification` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '알림 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `related_id` BIGINT UNSIGNED NOT NULL COMMENT '관련 ID',
  `alarm_type` VARCHAR(30) NOT NULL COMMENT '알림 타입',
  `is_read` TINYINT(1) NOT NULL DEFAULT '0' COMMENT '읽음 여부',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`id`),
  INDEX `idx_notification_member_read` (`member_id` ASC, `is_read` ASC, `id` DESC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '알림';


-- -----------------------------------------------------
-- Table `moas_db`.`onchain_record`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`onchain_record` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '온체인 기록 ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '계약 ID',
  `tx_hash` VARCHAR(66) NOT NULL COMMENT '트랜잭션 해시',
  `action_type` ENUM('MINT', 'UPDATE_STATUS') NOT NULL COMMENT '액션 타입',
  `status` ENUM('PENDING', 'SUCCEEDED', 'FAILED') NOT NULL DEFAULT 'PENDING' COMMENT '트랜잭션 상태',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_onchain_tx_hash` (`tx_hash` ASC) VISIBLE,
  INDEX `idx_onchain_contract_id` (`contract_id` ASC) VISIBLE,
  INDEX `idx_onchain_status` (`status` ASC, `created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '온체인 트랜잭션 기록';


-- -----------------------------------------------------
-- Table `moas_db`.`payment`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`payment` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '결제 ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '계약 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `amount` BIGINT UNSIGNED NOT NULL COMMENT '금액',
  `type` ENUM('PAYMENT', 'SETTLEMENT', 'FEE') NOT NULL COMMENT '결제 유형',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`id`),
  INDEX `idx_payment_contract_id` (`contract_id` ASC) VISIBLE,
  INDEX `idx_payment_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_payment_type` (`type` ASC, `created_at` ASC) VISIBLE,
  INDEX `idx_payment_created_at` (`created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '결제/정산';


-- -----------------------------------------------------
-- Table `moas_db`.`penalty_record`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`penalty_record` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '페널티 이력 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '대상 회원 ID',
  `contract_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT '계약 ID',
  `changed_by` INT UNSIGNED NULL DEFAULT NULL COMMENT '처리자 회원 ID',
  `penalty_score` TINYINT NOT NULL COMMENT '페널티 점수 (음수 가능)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `changed_at` DATETIME NULL DEFAULT NULL COMMENT '변경일시',
  PRIMARY KEY (`id`),
  INDEX `idx_penalty_record_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_penalty_record_contract_id` (`contract_id` ASC) VISIBLE,
  INDEX `idx_penalty_record_created_at` (`created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '페널티 이력';


-- -----------------------------------------------------
-- Table `moas_db`.`portfolio`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`portfolio` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '포트폴리오 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `position_id` INT UNSIGNED NOT NULL COMMENT '포지션 ID',
  `title` VARCHAR(100) NOT NULL COMMENT '제목',
  `description` TEXT NULL DEFAULT NULL COMMENT '설명',
  `thumbnail_image_url` VARCHAR(512) NULL DEFAULT NULL COMMENT '썸네일 이미지 URL',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  INDEX `idx_portfolio_position_id` (`position_id` ASC) VISIBLE,
  INDEX `idx_portfolio_member_deleted` (`member_id` ASC, `deleted_at` ASC) VISIBLE,
  INDEX `idx_portfolio_created_at` (`created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '포트폴리오';


-- -----------------------------------------------------
-- Table `moas_db`.`portfolio_file`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`portfolio_file` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '파일 ID',
  `portfolio_id` BIGINT UNSIGNED NOT NULL COMMENT '포트폴리오 ID',
  `original_file_name` VARCHAR(100) NOT NULL COMMENT '원본 파일명',
  `stored_file_url` VARCHAR(512) NOT NULL COMMENT '저장된 파일 URL',
  `file_type` VARCHAR(100) NOT NULL COMMENT '파일 타입',
  `file_size` INT UNSIGNED NOT NULL COMMENT '파일 크기 (bytes)',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '업로드일시',
  PRIMARY KEY (`id`),
  INDEX `idx_portfolio_file_portfolio_id` (`portfolio_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '포트폴리오 첨부파일';


-- -----------------------------------------------------
-- Table `moas_db`.`portfolio_image`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`portfolio_image` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '이미지 ID',
  `portfolio_id` BIGINT UNSIGNED NOT NULL COMMENT '포트폴리오 ID',
  `original_image_id` BIGINT UNSIGNED NULL DEFAULT NULL COMMENT '원본 이미지 ID',
  `image_url` VARCHAR(512) NOT NULL COMMENT '이미지 URL',
  `image_order` TINYINT UNSIGNED NOT NULL COMMENT '이미지 순서',
  `image_size` INT UNSIGNED NOT NULL COMMENT '이미지 크기 (bytes)',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '업로드일시',
  PRIMARY KEY (`id`),
  INDEX `idx_portfolio_image_portfolio_id` (`portfolio_id` ASC) VISIBLE,
  INDEX `idx_portfolio_image_order` (`portfolio_id` ASC, `image_order` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '포트폴리오 이미지';


-- -----------------------------------------------------
-- Table `moas_db`.`position`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`position` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '포지션 ID',
  `category_id` TINYINT UNSIGNED NOT NULL COMMENT '카테고리 ID',
  `position_name` VARCHAR(30) NOT NULL COMMENT '포지션명',
  PRIMARY KEY (`id`),
  INDEX `idx_position_category_id` (`category_id` ASC) VISIBLE,
  INDEX `idx_position_name` (`position_name` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '직무 포지션';


-- -----------------------------------------------------
-- Table `moas_db`.`project`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`project` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '프로젝트 ID',
  `recruitment_id` INT UNSIGNED NOT NULL COMMENT '모집공고 ID',
  `status` ENUM('ONGOING', 'COMPLETED') NOT NULL DEFAULT 'ONGOING' COMMENT '프로젝트 상태',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_project_recruitment_id` (`recruitment_id` ASC) VISIBLE,
  INDEX `idx_project_status` (`status` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트';


-- -----------------------------------------------------
-- Table `moas_db`.`project_application`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`project_application` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '지원 ID',
  `project_position_id` INT UNSIGNED NOT NULL COMMENT '프로젝트 직무 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '지원자 회원 ID',
  `portfolio_id` BIGINT UNSIGNED NOT NULL COMMENT '포트폴리오 ID',
  `status` ENUM('PENDING', 'REJECTED', 'OFFERED') NOT NULL DEFAULT 'PENDING' COMMENT '지원 상태',
  `message` VARCHAR(100) NULL DEFAULT NULL COMMENT '지원 메시지',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '지원일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_application` (`project_position_id` ASC, `member_id` ASC, `portfolio_id` ASC, `deleted_at` ASC) VISIBLE,
  INDEX `idx_application_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_application_portfolio_id` (`portfolio_id` ASC) VISIBLE,
  INDEX `idx_application_status` (`status` ASC, `created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 지원';


-- -----------------------------------------------------
-- Table `moas_db`.`project_bookmark`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`project_bookmark` (
  `member_id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `project_recruitment_id` INT UNSIGNED NOT NULL COMMENT '모집공고 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '북마크일시',
  PRIMARY KEY (`member_id`, `project_recruitment_id`),
  INDEX `idx_bookmark_project_id` (`project_recruitment_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 북마크';


-- -----------------------------------------------------
-- Table `moas_db`.`project_position`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`project_position` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '프로젝트 포지션 ID',
  `project_id` INT UNSIGNED NOT NULL COMMENT '프로젝트 ID',
  `position_id` INT UNSIGNED NOT NULL COMMENT '포지션 ID',
  `budget` INT UNSIGNED NOT NULL COMMENT '예산',
  `headcount` TINYINT UNSIGNED NOT NULL COMMENT '모집 인원',
    `status` ENUM('RECRUITING', 'COMPLETED') NOT NULL default 'RECRUITING' COMMENT '직무별 모집 상태',
  PRIMARY KEY (`id`),
  INDEX `idx_project_position_project_id` (`project_id` ASC) VISIBLE,
  INDEX `idx_project_position_position_id` (`position_id` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 포지션별 모집';


-- -----------------------------------------------------
-- Table `moas_db`.`project_recruitment`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`project_recruitment` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '모집공고 ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '작성자 회원 ID',
  `district_id` INT UNSIGNED NOT NULL COMMENT '지역 ID',
  `title` VARCHAR(30) NOT NULL COMMENT '제목',
  `description` TEXT NULL DEFAULT NULL COMMENT '상세 설명',
  `summary` VARCHAR(100) NULL DEFAULT NULL COMMENT '요약',
  `view_count` INT UNSIGNED NOT NULL DEFAULT '0' COMMENT '조회수',
  `start_at` DATETIME NOT NULL COMMENT '프로젝트 시작일',
  `end_at` DATETIME NOT NULL COMMENT '프로젝트 종료일',
  `apply_deadline` DATETIME NOT NULL COMMENT '지원 마감일',
  `thumbnail_url` VARCHAR(512) NULL DEFAULT NULL COMMENT '썸네일 URL',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  `closed_at` DATETIME NULL DEFAULT NULL COMMENT '마감일시',
  `deleted_at` DATETIME NULL DEFAULT NULL COMMENT '삭제일시',
  `deleted_by` INT UNSIGNED NULL DEFAULT NULL COMMENT '삭제자 회원 ID',
  PRIMARY KEY (`id`),
  INDEX `idx_recruitment_member_id` (`member_id` ASC) VISIBLE,
  INDEX `idx_recruitment_district_id` (`district_id` ASC) VISIBLE,
  INDEX `idx_recruitment_dates` (`apply_deadline` ASC, `start_at` ASC, `deleted_at` ASC) VISIBLE,
  INDEX `idx_recruitment_created_at` (`created_at` DESC) VISIBLE,
  FULLTEXT INDEX `ft_recruitment_title_desc` (`title`, `description`) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 모집공고';


-- -----------------------------------------------------
-- Table `moas_db`.`province`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`province` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '시도 ID',
  `code` VARCHAR(10) NOT NULL COMMENT '시도 코드',
  `name_ko` VARCHAR(50) NOT NULL COMMENT '시도명',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_province_code` (`code` ASC) VISIBLE,
  INDEX `idx_province_name` (`name_ko` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '시/도 마스터';


-- -----------------------------------------------------
-- Table `moas_db`.`review`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`review` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '리뷰 ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '계약 ID',
  `reviewer_member_id` INT UNSIGNED NOT NULL COMMENT '평가자 회원 ID',
  `reviewee_member_id` INT UNSIGNED NOT NULL COMMENT '피평가자 회원 ID',
  `rating` TINYINT UNSIGNED NOT NULL COMMENT '평점 (1-5)',
  `comment` VARCHAR(500) NULL DEFAULT NULL COMMENT '리뷰 내용',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_review` (`contract_id` ASC, `reviewer_member_id` ASC, `reviewee_member_id` ASC) VISIBLE,
  INDEX `idx_review_reviewer_id` (`reviewer_member_id` ASC) VISIBLE,
  INDEX `idx_review_reviewee_id` (`reviewee_member_id` ASC) VISIBLE,
  INDEX `idx_review_created_at` (`created_at` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '프로젝트 리뷰';


-- -----------------------------------------------------
-- Table `moas_db`.`role`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`role` (
  `id` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '권한 ID',
  `name` VARCHAR(20) NOT NULL COMMENT '권한명',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_role_name` (`name` ASC) VISIBLE)
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '사용자 권한';


-- -----------------------------------------------------
-- Table `moas_db`.`total_penalty`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `moas_db`.`total_penalty` (
  `id` INT UNSIGNED NOT NULL COMMENT '회원 ID',
  `score` TINYINT UNSIGNED NOT NULL DEFAULT '0' COMMENT '누적 페널티 점수',
  `updated_at` DATETIME NULL DEFAULT NULL COMMENT '수정일시',
  PRIMARY KEY (`id`))
ENGINE = InnoDB
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci
COMMENT = '회원 누적 페널티';


-- 카테고리 (대분류) 삽입
INSERT INTO `moas_db`.`category` (`category_name`) VALUES
('음악/공연'),
('사진/영상/미디어'),
('디자인'),
('기타');

-- 포지션 (소분류) 삽입
-- 음악/공연 (category_id = 1)
INSERT INTO `moas_db`.`position` (`category_id`, `position_name`) VALUES
(1, '댄서'),
(1, '뮤지션'),
(1, 'DJ'),
(1, '가수');

-- 사진/영상/미디어 (category_id = 2)
INSERT INTO `moas_db`.`position` (`category_id`, `position_name`) VALUES
(2, '포토그래퍼'),
(2, '영상감독'),
(2, '크리에이터'),
(2, '배우'),
(2, '모델');

-- 디자인 (category_id = 3)
INSERT INTO `moas_db`.`position` (`category_id`, `position_name`) VALUES
(3, '디자이너'),
(3, '그래피티 아티스트'),
(3, '일러스트레이터'),
(3, '그래픽 디자이너'),
(3, '타투이스트');

-- 기타 (category_id = 4)
INSERT INTO `moas_db`.`position` (`category_id`, `position_name`) VALUES
(4, '기타');