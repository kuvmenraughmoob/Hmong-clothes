package com.Hmong.vo;

// 分页结果 VO

import lombok.Data;
import java.util.List;

@Data
public class PageResult<T> {
    private List<T> list;  // 分页数据列表
    private Long total;    // 总记录数
    private Integer page;  // 当前页码
    private Integer size;  // 每页条数
    private Integer pages; // 总页数
}