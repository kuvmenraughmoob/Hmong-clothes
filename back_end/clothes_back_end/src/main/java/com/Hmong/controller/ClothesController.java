package com.Hmong.controller;

// 服饰 CRUD 接口

import com.Hmong.dto.ClothesAddDTO;
import com.Hmong.dto.ClothesUpdateDTO;
import com.Hmong.service.ClothesService;
import com.Hmong.util.ResultUtil;
import com.Hmong.vo.ClothesVO;
import com.Hmong.vo.PageResult;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.annotation.Resource;

@RestController
@RequestMapping("/clothes")
public class ClothesController {

    @Resource
    private ClothesService clothesService;

    // 普通用户可查看自己的列表，管理员可查看全局列表
    @GetMapping
    public ResponseEntity<ResultUtil<PageResult<ClothesVO>>> getClothesList(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String category
    ) {
        return ResultUtil.ok(clothesService.getClothesList(page, size, category));
    }

    /**
     * 公共图片库列表：仅返回已审核通过的图片
     * 任何人都可以访问，用于前端搜索/浏览
     */
    @GetMapping("/public")
    public ResponseEntity<ResultUtil<PageResult<ClothesVO>>> getPublicClothesList(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String keyword
    ) {
        return ResultUtil.ok(clothesService.getPublicClothesList(page, size, category, region, keyword));
    }

    // 普通用户可查看自己的详情，管理员可查看全局详情
    @GetMapping("/{id}")
    public ResponseEntity<ResultUtil<ClothesVO>> getClothesById(@PathVariable Long id) {
        return ResultUtil.ok(clothesService.getClothesById(id));
    }

    // 普通用户可添加自己的资源，管理员可添加全局资源
    @PostMapping
    public ResponseEntity<ResultUtil<ClothesVO>> addClothes(@Valid @RequestBody ClothesAddDTO addDTO) {
        return ResultUtil.created(clothesService.addClothes(addDTO));
    }

    // 普通用户可修改自己的资源，管理员可修改全局资源
    @PutMapping("/{id}")
    public ResponseEntity<ResultUtil<ClothesVO>> updateClothes(
            @PathVariable Long id,
            @RequestBody ClothesUpdateDTO updateDTO
    ) {
        return ResultUtil.ok(clothesService.updateClothes(id, updateDTO));
    }

    // 普通用户可删除自己的资源，管理员可删除全局资源
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClothes(@PathVariable Long id) {
        clothesService.deleteClothes(id);
        return ResultUtil.noContent();
    }

    /**
     * 点赞接口：任何人都可以对图片点赞
     */
    @PostMapping("/{id}/like")
    public ResponseEntity<ResultUtil<Integer>> likeClothes(@PathVariable Long id) {
        return ResultUtil.ok(clothesService.updateLikeCount(id, true));
    }

    /**
     * 取消点赞接口：任何人都可以取消对图片的点赞
     */
    @PostMapping("/{id}/unlike")
    public ResponseEntity<ResultUtil<Integer>> unlikeClothes(@PathVariable Long id) {
        return ResultUtil.ok(clothesService.updateLikeCount(id, false));
    }

    /**
     * 管理员审核接口：通过
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<ResultUtil<Void>> approveClothes(@PathVariable Long id) {
        clothesService.reviewClothes(id, true, null);
        return ResultUtil.ok();
    }

    /**
     * 管理员审核接口：驳回并给出原因
     */
    @PostMapping("/{id}/reject")
    public ResponseEntity<ResultUtil<Void>> rejectClothes(
            @PathVariable Long id,
            @RequestBody RejectDTO rejectDTO
    ) {
        clothesService.reviewClothes(id, false, rejectDTO.getReason());
        return ResultUtil.ok();
    }

    // 审核驳回请求体
    static class RejectDTO {
        private String reason;

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }
}