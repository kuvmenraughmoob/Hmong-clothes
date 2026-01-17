package com.Hmong.repository;

import com.Hmong.entity.HmongClothes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface HmongClothesRepository extends JpaRepository<HmongClothes, Long> {

    // 按分类分页查询（全局）
    Page<HmongClothes> findByCategory(String category, Pageable pageable);

    // 按分类分页查询（用户自己的资源）
    Page<HmongClothes> findByCategoryAndUserId(String category, Long userId, Pageable pageable);

    // 分页查询用户自己的所有资源
    Page<HmongClothes> findByUserId(Long userId, Pageable pageable);

    // 查询用户自己的单个资源（用于修改、删除、详情）
    Optional<HmongClothes> findByIdAndUserId(Long id, Long userId);

    // 检查用户自己的资源是否存在（用于删除前校验）
    boolean existsByIdAndUserId(Long id, Long userId);

    // 按审核状态分页查询（公共列表：仅展示 APPROVED）
    Page<HmongClothes> findByStatus(String status, Pageable pageable);

    // 按审核状态 + 分类分页查询
    Page<HmongClothes> findByStatusAndCategory(String status, String category, Pageable pageable);

    // 按审核状态 + 地区分页查询
    Page<HmongClothes> findByStatusAndRegion(String status, String region, Pageable pageable);

    // 按审核状态 + 分类 + 地区分页查询
    Page<HmongClothes> findByStatusAndCategoryAndRegion(String status, String category, String region, Pageable pageable);
}