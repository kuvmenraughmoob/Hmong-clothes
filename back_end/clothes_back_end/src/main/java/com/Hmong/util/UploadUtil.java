package com.Hmong.util;

import cn.hutool.core.io.FileUtil;
import cn.hutool.core.util.IdUtil;
import com.Hmong.config.StorageConfig;
import com.Hmong.exception.BusinessException;
import com.Hmong.exception.ResultEnum;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.Resource;
import java.io.File;
import java.io.IOException;

@Slf4j
@Component
public class UploadUtil {

    @Resource
    private StorageConfig storageConfig;

    /**
     * 图片上传核心方法
     */
    public String uploadImage(MultipartFile file) {
        // 1. 校验文件是否为空
        if (file.isEmpty()) {
            throw new BusinessException(ResultEnum.UPLOAD_FILE_EMPTY);
        }

        // 2. 校验文件格式
        String originalFilename = file.getOriginalFilename();
        String suffix = FileUtil.extName(originalFilename).toLowerCase();  // 获取文件后缀（小写）
        if (!storageConfig.getAllowTypeList().contains(suffix)) {
            throw new BusinessException(ResultEnum.UPLOAD_FILE_TYPE_ERROR);
        }

        // 3. 生成唯一文件名（避免覆盖）
        String fileName = IdUtil.simpleUUID() + "." + suffix;  // UUID生成唯一名称

        // 4. 确保存储目录存在（使用绝对路径，避免被Tomcat当作相对路径写到临时目录）
        File baseDir = new File(storageConfig.getBasePath()).getAbsoluteFile();
        if (!baseDir.exists()) {
            baseDir.mkdirs();  // 递归创建目录
        }

        // 5. 保存文件到本地
        File targetFile = new File(baseDir, fileName);
        try {
            file.transferTo(targetFile);  // 保存文件
        } catch (IOException e) {
            log.error("保存上传文件失败，目标路径：{}，错误：{}", targetFile.getAbsolutePath(), e.getMessage(), e);
            throw new BusinessException(ResultEnum.UPLOAD_FILE_FAIL);
        }

        // 6. 返回图片访问URL（前端拼接后端域名）
        return storageConfig.getAccessPath() + fileName;
    }
}