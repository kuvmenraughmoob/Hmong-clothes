package com.Hmong.service.impl;

import com.Hmong.dto.ClothesAddDTO;
import com.Hmong.dto.ClothesUpdateDTO;
import com.Hmong.entity.HmongClothes;
import com.Hmong.entity.SysUser;
import com.Hmong.exception.BusinessException;
import com.Hmong.exception.ResultEnum;
import com.Hmong.repository.HmongClothesRepository;
import com.Hmong.repository.SysUserRepository;
import com.Hmong.service.ClothesService;
import com.Hmong.vo.ClothesVO;
import com.Hmong.vo.PageResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.util.Assert;

import jakarta.annotation.Resource;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClothesServiceImpl implements ClothesService {

    private static final String STATUS_PENDING = "PENDING";
    private static final String STATUS_APPROVED = "APPROVED";
    private static final String STATUS_REJECTED = "REJECTED";

    @Resource
    private HmongClothesRepository clothesRepository;

    @Resource
    private SysUserRepository sysUserRepository;

    @Override
    public PageResult<ClothesVO> getClothesList(Integer page, Integer size, String category) {
        // 获取当前登录用户
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        Pageable pageable = PageRequest.of(page - 1, size, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<HmongClothes> clothesPage;

        // 管理员：查询所有资源；普通用户：仅查询自己的资源
        if (currentUser.getRole().equals("ROLE_ADMIN")) {
            if (category != null) {
                clothesPage = clothesRepository.findByCategory(category, pageable);
            } else {
                clothesPage = clothesRepository.findAll(pageable);
            }
        } else {
            if (category != null) {
                clothesPage = clothesRepository.findByCategoryAndUserId(category, currentUser.getId(), pageable);
            } else {
                clothesPage = clothesRepository.findByUserId(currentUser.getId(), pageable);
            }
        }

        return buildPageResult(clothesPage, page, size);
    }

    @Override
    public ClothesVO getClothesById(Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        HmongClothes clothes;
        // 管理员：查询所有资源；普通用户：仅查询自己的资源
        if (currentUser.getRole().equals("ROLE_ADMIN")) {
            clothes = clothesRepository.findById(id)
                    .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));
        } else {
            clothes = clothesRepository.findByIdAndUserId(id, currentUser.getId())
                    .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));
        }
        return convertToVO(clothes);
    }

    @Override
    public ClothesVO addClothes(ClothesAddDTO addDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        HmongClothes clothes = new HmongClothes();
        clothes.setName(addDTO.getName());
        clothes.setCategory(addDTO.getCategory());
        clothes.setRegion(addDTO.getRegion());
        clothes.setDescription(addDTO.getDescription());
        clothes.setImageUrl(addDTO.getImageUrl());
        clothes.setDevice(addDTO.getDevice());
        clothes.setUserId(currentUser.getId()); // 关联当前登录用户
        // 新增数据初始点赞数为0
        clothes.setLikes(0);
        // 新增数据默认状态为待审核
        clothes.setStatus(STATUS_PENDING);
        clothes.setReviewReason(null);

        HmongClothes savedClothes = clothesRepository.save(clothes);
        return convertToVO(savedClothes);
    }

    @Override
    public ClothesVO updateClothes(Long id, ClothesUpdateDTO updateDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        HmongClothes clothes;
        // 管理员：修改所有资源；普通用户：仅修改自己的资源
        if (currentUser.getRole().equals("ROLE_ADMIN")) {
            clothes = clothesRepository.findById(id)
                    .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));
        } else {
            clothes = clothesRepository.findByIdAndUserId(id, currentUser.getId())
                    .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));
        }

        if (updateDTO.getName() != null) clothes.setName(updateDTO.getName());
        if (updateDTO.getCategory() != null) clothes.setCategory(updateDTO.getCategory());
        if (updateDTO.getRegion() != null) clothes.setRegion(updateDTO.getRegion());
        if (updateDTO.getDescription() != null) clothes.setDescription(updateDTO.getDescription());
        if (updateDTO.getImageUrl() != null) clothes.setImageUrl(updateDTO.getImageUrl());
        if (updateDTO.getDevice() != null) clothes.setDevice(updateDTO.getDevice());

        HmongClothes updatedClothes = clothesRepository.save(clothes);
        return convertToVO(updatedClothes);
    }

    @Override
    public void deleteClothes(Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        // 管理员：删除所有资源；普通用户：仅删除自己的资源
        if (currentUser.getRole().equals("ROLE_ADMIN")) {
            if (!clothesRepository.existsById(id)) {
                throw new BusinessException(ResultEnum.DATA_NOT_FOUND);
            }
        } else {
            if (!clothesRepository.existsByIdAndUserId(id, currentUser.getId())) {
                throw new BusinessException(ResultEnum.DATA_NOT_FOUND);
            }
        }
        clothesRepository.deleteById(id);
    }

    @Override
    public PageResult<ClothesVO> getPublicClothesList(Integer page, Integer size, String category, String region, String keyword) {
        if (page == null || page < 1) page = 1;
        if (size == null || size < 1) size = 12;

        Pageable pageable = PageRequest.of(page - 1, size, Sort.by(Sort.Direction.DESC, "createTime"));

        Page<HmongClothes> clothesPage;
        boolean hasCategory = category != null && !category.trim().isEmpty();
        boolean hasRegion = region != null && !region.trim().isEmpty();

        if (hasCategory && hasRegion) {
            clothesPage = clothesRepository.findByStatusAndCategoryAndRegion(STATUS_APPROVED, category, region, pageable);
        } else if (hasCategory) {
            clothesPage = clothesRepository.findByStatusAndCategory(STATUS_APPROVED, category, pageable);
        } else if (hasRegion) {
            clothesPage = clothesRepository.findByStatusAndRegion(STATUS_APPROVED, region, pageable);
        } else {
            clothesPage = clothesRepository.findByStatus(STATUS_APPROVED, pageable);
        }

        // 关键字搜索在当前页结果内进行简单过滤
        if (keyword != null && !keyword.trim().isEmpty()) {
            String lower = keyword.toLowerCase();
            List<HmongClothes> filtered = clothesPage.getContent().stream()
                    .filter(c -> {
                        String name = c.getName() == null ? "" : c.getName().toLowerCase();
                        String desc = c.getDescription() == null ? "" : c.getDescription().toLowerCase();
                        String cat = c.getCategory() == null ? "" : c.getCategory().toLowerCase();
                        String reg = c.getRegion() == null ? "" : c.getRegion().toLowerCase();
                        return name.contains(lower) || desc.contains(lower) || cat.contains(lower) || reg.contains(lower);
                    })
                    .toList();

            PageResult<ClothesVO> result = new PageResult<>();
            List<ClothesVO> voList = filtered.stream()
                    .map(this::convertToVO)
                    .collect(Collectors.toList());
            result.setList(voList);
            result.setTotal((long) filtered.size());
            result.setPage(page);
            result.setSize(size);
            result.setPages(clothesPage.getTotalPages());
            return result;
        }

        return buildPageResult(clothesPage, page, size);
    }

    @Override
    public void reviewClothes(Long id, boolean approved, String reason) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        // 仅管理员可审核
        if (!"ROLE_ADMIN".equals(currentUser.getRole())) {
            throw new BusinessException(ResultEnum.PERMISSION_DENIED);
        }

        HmongClothes clothes = clothesRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));

        if (approved) {
            clothes.setStatus(STATUS_APPROVED);
            clothes.setReviewReason(null);
        } else {
            clothes.setStatus(STATUS_REJECTED);
            clothes.setReviewReason(reason);
        }

        clothesRepository.save(clothes);
    }

    @Override
    public Integer updateLikeCount(Long id, boolean like) {
        HmongClothes clothes = clothesRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ResultEnum.DATA_NOT_FOUND));

        Integer currentLikes = clothes.getLikes();
        if (currentLikes == null) {
            currentLikes = 0;
        }

        if (like) {
            currentLikes = currentLikes + 1;
        } else if (currentLikes > 0) {
            currentLikes = currentLikes - 1;
        }

        clothes.setLikes(currentLikes);
        clothesRepository.save(clothes);
        return currentLikes;
    }

    private PageResult<ClothesVO> buildPageResult(Page<HmongClothes> clothesPage, Integer page, Integer size) {
        List<ClothesVO> voList = clothesPage.getContent().stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());

        PageResult<ClothesVO> pageResult = new PageResult<>();
        pageResult.setList(voList);
        pageResult.setTotal(clothesPage.getTotalElements());
        pageResult.setPage(page);
        pageResult.setSize(size);
        pageResult.setPages(clothesPage.getTotalPages());

        return pageResult;
    }

    private ClothesVO convertToVO(HmongClothes clothes) {
        ClothesVO vo = new ClothesVO();
        vo.setId(clothes.getId());
        vo.setUserId(clothes.getUserId());
        // 查询上传者用户名
        sysUserRepository.findById(clothes.getUserId())
                .ifPresent(user -> vo.setUploader(user.getUsername()));
        vo.setName(clothes.getName());
        vo.setCategory(clothes.getCategory());
        vo.setRegion(clothes.getRegion());
        vo.setDescription(clothes.getDescription());
        vo.setImageUrl(clothes.getImageUrl());
        vo.setCreateTime(clothes.getCreateTime());
        vo.setStatus(clothes.getStatus());
        vo.setReviewReason(clothes.getReviewReason());
        vo.setDevice(clothes.getDevice());
        vo.setLikes(clothes.getLikes());
        return vo;
    }
}