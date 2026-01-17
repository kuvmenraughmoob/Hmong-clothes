package com.Hmong.service;

// 服务接口

import com.Hmong.dto.ClothesAddDTO;
import com.Hmong.dto.ClothesUpdateDTO;
import com.Hmong.vo.ClothesVO;
import com.Hmong.vo.PageResult;

public interface ClothesService {
    // 分页查询服饰列表（后台/个人中心使用，区分管理员与普通用户）
    PageResult<ClothesVO> getClothesList(Integer page, Integer size, String category);

    // 分页查询已审核通过的服饰列表（公共图片库/搜索使用，支持简单条件）
    PageResult<ClothesVO> getPublicClothesList(Integer page, Integer size, String category, String region, String keyword);

    // 管理员审核：通过或驳回（需提供原因）
    void reviewClothes(Long id, boolean approved, String reason);

    // 根据ID查询服饰详情
    ClothesVO getClothesById(Long id);

    // 添加服饰
    ClothesVO addClothes(ClothesAddDTO addDTO);

    // 修改服饰
    ClothesVO updateClothes(Long id, ClothesUpdateDTO updateDTO);

    // 删除服饰
    void deleteClothes(Long id);

    // 更新点赞数量（like=true 点赞，false 取消点赞），返回最新点赞数
    Integer updateLikeCount(Long id, boolean like);
}