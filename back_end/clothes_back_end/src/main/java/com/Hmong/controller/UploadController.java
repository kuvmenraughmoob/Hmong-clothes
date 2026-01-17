package com.Hmong.controller;

// 图片上传接口

import com.Hmong.util.ResultUtil;
import com.Hmong.util.UploadUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/upload")
public class UploadController {

    @Resource
    private UploadUtil uploadUtil;

    /**
     * 图片上传接口
     */
    @PostMapping("/image")
    public ResponseEntity<ResultUtil<Map<String, String>>> uploadImage(@RequestParam("file") MultipartFile file) {
        String imageUrl = uploadUtil.uploadImage(file);
        Map<String, String> data = new HashMap<>();
        data.put("imageUrl", imageUrl);
        return ResultUtil.created(data);
    }
}