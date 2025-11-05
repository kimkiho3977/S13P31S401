package com.s401.moas.chat.repository;

import com.s401.moas.chat.domain.ChatMessageFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChatMessageFileRepository extends JpaRepository<ChatMessageFile, Long> {
}
