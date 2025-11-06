package com.s401.moas.project.repository;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import com.s401.moas.project.service.dto.ProjectListDto;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class ProjectRecruitmentRepository {

	private final NamedParameterJdbcTemplate jdbcTemplate;

	public static class ProjectRow {
		public Long id;
		public String title;
		public String summary;
		public String thumbnailUrl;
		public String provinceCode;
		public String province;
		public String districtCode;
		public String district;
		public OffsetDateTime startAt;
		public OffsetDateTime endAt;
		public Long totalBudget;
		public Long viewCount;
		public OffsetDateTime createdAt;
		public OffsetDateTime updatedAt;
		public Boolean bookmarked;
	}

	public long countAllWithFilters(String q,
			List<Integer> categoryIds,
			List<Integer> positionIds,
			String provinceCode,
			List<String> districtCodes) {
		StringBuilder sql = new StringBuilder();
		sql.append("SELECT COUNT(DISTINCT r.id)\n");
		sql.append("FROM project_recruitment r\n");
		sql.append("LEFT JOIN district d ON d.id = r.district_id\n");
		sql.append("LEFT JOIN province p ON p.id = d.province_id\n");
		sql.append("LEFT JOIN project prj ON prj.recruitment_id = r.id\n");
		sql.append("LEFT JOIN project_position pp ON pp.project_id = prj.id\n");
		sql.append("LEFT JOIN position pos ON pos.id = pp.position_id\n");
		sql.append("LEFT JOIN category c ON c.id = pos.category_id\n");
		sql.append("WHERE r.deleted_at IS NULL\n");
		MapSqlParameterSource params = new MapSqlParameterSource();
		appendFilters(sql, params, q, categoryIds, positionIds, provinceCode, districtCodes);
		return Optional.ofNullable(jdbcTemplate.queryForObject(sql.toString(), params, Long.class)).orElse(0L);
	}

	public List<ProjectRow> findProjects(int page, int size, String sort, Integer currentMemberId,
			String q,
			List<Integer> categoryIds,
			List<Integer> positionIds,
			String provinceCode,
			List<String> districtCodes) {
		String orderBy = "r.created_at DESC";
		if ("views".equalsIgnoreCase(sort)) {
			orderBy = "r.view_count DESC, r.created_at DESC";
		} else if ("start".equalsIgnoreCase(sort)) {
			orderBy = "r.start_at ASC, r.created_at DESC";
		} else if ("amount".equalsIgnoreCase(sort)) {
			orderBy = "total_budget DESC, r.created_at DESC";
		} else if ("created".equalsIgnoreCase(sort)) {
			orderBy = "r.created_at DESC";
		}

		StringBuilder sql = new StringBuilder();
		sql.append("SELECT\n");
		sql.append(		"  r.id, r.title, r.summary, r.thumbnail_url, r.start_at, r.end_at, r.created_at, r.updated_at, r.view_count,\n");
		sql.append(		"  p.code AS province_code, p.name_ko AS province, d.code AS district_code, d.name_ko AS district,\n");
		sql.append(		"  COALESCE(SUM(pp.budget), 0) AS total_budget,\n");
		sql.append(		"  CASE WHEN :memberId IS NULL THEN FALSE ELSE (MAX(CASE WHEN pb.member_id IS NULL THEN 0 ELSE 1 END) = 1) END AS bookmarked\n");
		sql.append("FROM project_recruitment r\n");
		sql.append("LEFT JOIN district d ON d.id = r.district_id\n");
		sql.append("LEFT JOIN province p ON p.id = d.province_id\n");
		sql.append("LEFT JOIN project prj ON prj.recruitment_id = r.id\n");
		sql.append("LEFT JOIN project_position pp ON pp.project_id = prj.id\n");
		sql.append("LEFT JOIN position pos ON pos.id = pp.position_id\n");
		sql.append("LEFT JOIN category c ON c.id = pos.category_id\n");
		sql.append("LEFT JOIN project_bookmark pb ON pb.project_recruitment_id = r.id AND pb.member_id = :memberId\n");
		sql.append("WHERE r.deleted_at IS NULL\n");

		MapSqlParameterSource params = new MapSqlParameterSource()
				.addValue("memberId", currentMemberId)
				.addValue("limit", size)
				.addValue("offset", Math.max(page - 1, 0) * size);

		appendFilters(sql, params, q, categoryIds, positionIds, provinceCode, districtCodes);

		sql.append("GROUP BY r.id\n");
		sql.append("ORDER BY ").append(orderBy).append("\n");
		sql.append("LIMIT :limit OFFSET :offset");

		return jdbcTemplate.query(sql.toString(), params, (rs, rowNum) -> {
			ProjectRow row = new ProjectRow();
			row.id = rs.getLong("id");
			row.title = rs.getString("title");
			row.summary = rs.getString("summary");
			row.thumbnailUrl = rs.getString("thumbnail_url");
			row.provinceCode = rs.getString("province_code");
			row.province = rs.getString("province");
			row.districtCode = rs.getString("district_code");
			row.district = rs.getString("district");
			row.startAt = toOffset(rs.getTimestamp("start_at"));
			row.endAt = toOffset(rs.getTimestamp("end_at"));
			row.createdAt = toOffset(rs.getTimestamp("created_at"));
			row.updatedAt = toOffset(rs.getTimestamp("updated_at"));
			row.viewCount = Optional.ofNullable(rs.getLong("view_count")).orElse(0L);
			if (rs.wasNull())
				row.viewCount = 0L;
			row.totalBudget = Optional.ofNullable(rs.getLong("total_budget")).orElse(0L);
			if (rs.wasNull())
				row.totalBudget = 0L;
			row.bookmarked = rs.getBoolean("bookmarked");
			return row;
		});
	}

	private void appendFilters(StringBuilder sql, MapSqlParameterSource params,
				String q, List<Integer> categoryIds, List<Integer> positionIds, String provinceCode, List<String> districtCodes) {
		if (q != null && !q.isBlank()) {
			sql.append("  AND r.title LIKE :q\n");
			params.addValue("q", "%" + q.trim() + "%");
		}
		if (categoryIds != null && !categoryIds.isEmpty()) {
			sql.append("  AND c.id IN (:categoryIds)\n");
			params.addValue("categoryIds", categoryIds);
		}
		if (positionIds != null && !positionIds.isEmpty()) {
			sql.append("  AND pos.id IN (:positionIds)\n");
			params.addValue("positionIds", positionIds);
		}
		if (provinceCode != null && !provinceCode.isBlank()) {
			sql.append("  AND p.code = :provinceCode\n");
			params.addValue("provinceCode", provinceCode);
		}
		if (districtCodes != null && !districtCodes.isEmpty()) {
			sql.append("  AND d.code IN (:districtCodes)\n");
			params.addValue("districtCodes", districtCodes);
		}
	}

	public Map<Long, List<ProjectListDto.PositionBriefDto>> findPositionsByRecruitmentIds(Collection<Long> recruitmentIds) {
		if (recruitmentIds == null || recruitmentIds.isEmpty())
			return Collections.emptyMap();

		String sql = "SELECT r.id AS recruitment_id, c.category_name, pos.position_name, pp.budget\n" +
				"FROM project_recruitment r\n" +
				"JOIN project prj ON prj.recruitment_id = r.id\n" +
				"JOIN project_position pp ON pp.project_id = prj.id\n" +
				"JOIN position pos ON pos.id = pp.position_id\n" +
				"JOIN category c ON c.id = pos.category_id\n" +
				"WHERE r.id IN (:ids)";

		MapSqlParameterSource params = new MapSqlParameterSource().addValue("ids", recruitmentIds);

		return jdbcTemplate.query(sql, params, (rs) -> {
			Map<Long, List<ProjectListDto.PositionBriefDto>> map = new HashMap<>();
			while (rs.next()) {
				long rid = rs.getLong("recruitment_id");
				ProjectListDto.PositionBriefDto brief = ProjectListDto.PositionBriefDto.builder()
						.categoryName(rs.getString("category_name"))
						.positionName(rs.getString("position_name"))
						.budget(Optional.ofNullable(rs.getObject("budget")).map(o -> ((Number) o).longValue())
								.orElse(null))
						.build();
				map.computeIfAbsent(rid, k -> new ArrayList<>()).add(brief);
			}
			return map;
		});
	}

	private static OffsetDateTime toOffset(java.sql.Timestamp ts) {
		if (ts == null)
			return null;
		return ts.toInstant().atOffset(ZoneOffset.UTC);
	}
}
