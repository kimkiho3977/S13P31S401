package com.s401.moas.project.service;

import com.s401.moas.project.repository.ProjectRecruitmentRepository;
import com.s401.moas.project.service.dto.ProjectListDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

	private final ProjectRecruitmentRepository queryRepository;

	public ProjectListDto getProjectList(int page, int size, String sort, Integer currentMemberId,
			String q,
			String categoryIdsCsv,
			String positionIdsCsv,
			String provinceCode,
			String districtCodesCsv) {
		List<Integer> categoryIds = parseCsvToIntList(categoryIdsCsv);
		List<Integer> positionIds = parseCsvToIntList(positionIdsCsv);
		List<String> districtCodes = parseCsvToStringList(districtCodesCsv);

		long total = queryRepository.countAllWithFilters(q, categoryIds, positionIds, provinceCode, districtCodes);
		var rows = queryRepository.findProjects(page, size, sort, currentMemberId, q, categoryIds, positionIds, provinceCode, districtCodes);
		Map<Long, List<ProjectListDto.PositionBriefDto>> posMap = queryRepository.findPositionsByRecruitmentIds(
				rows.stream().map(r -> r.id).collect(Collectors.toSet())
		);

		List<ProjectListDto.ProjectItemDto> items = rows.stream().map(r -> {
			boolean isOnline = (r.provinceCode == null && r.districtCode == null);
			return ProjectListDto.ProjectItemDto.builder()
					.id(r.id)
					.title(r.title)
					.summary(r.summary)
					.thumbnailUrl(r.thumbnailUrl)
					.isOnline(isOnline)
					.provinceCode(isOnline ? null : r.provinceCode)
					.province(isOnline ? null : r.province)
					.districtCode(isOnline ? null : r.districtCode)
					.district(isOnline ? null : r.district)
					.startAt(r.startAt)
					.endAt(r.endAt)
					.positions(posMap.getOrDefault(r.id, List.of()))
					.totalBudget(r.totalBudget)
					.viewCount(r.viewCount)
					.createdAt(r.createdAt)
					.updatedAt(r.updatedAt)
					.bookmarked(Boolean.TRUE.equals(r.bookmarked))
					.build();
		}).toList();

		return ProjectListDto.builder()
				.page(page)
				.size(size)
				.total(total)
				.items(items)
				.build();
	}

	private static List<Integer> parseCsvToIntList(String csv) {
		if (csv == null || csv.isBlank()) return List.of();
		return Arrays.stream(csv.split(","))
				.map(String::trim)
				.filter(s -> !s.isEmpty())
				.map(Integer::valueOf)
				.collect(Collectors.toList());
	}

	private static List<String> parseCsvToStringList(String csv) {
		if (csv == null || csv.isBlank()) return List.of();
		return Arrays.stream(csv.split(","))
				.map(String::trim)
				.filter(s -> !s.isEmpty())
				.collect(Collectors.toList());
	}
}
