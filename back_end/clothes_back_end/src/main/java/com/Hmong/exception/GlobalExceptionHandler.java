package com.Hmong.exception;

import com.Hmong.util.ResultUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException; // 导入权限不足异常
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/**
 * 全局异常捕获，统一返回格式
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {
    // 新增：处理权限不足异常（@PreAuthorize注解触发）
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ResultUtil<Void>> handleAccessDeniedException(AccessDeniedException e) {
        log.error("权限不足：{}", e.getMessage());
        return ResultUtil.error(HttpStatus.FORBIDDEN, ResultEnum.PERMISSION_DENIED);
    }

    // 处理业务异常
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ResultUtil<Void>> handleBusinessException(BusinessException e) {
        log.error("业务异常：{}", e.getMsg());
        HttpStatus status = e.getStatus() != null ? e.getStatus() : HttpStatus.BAD_REQUEST;
        return ResultUtil.error(status, e.getMsg());
    }

    // 处理上传文件过大异常（multipart 解析阶段抛出）
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ResultUtil<Void>> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException e) {
        log.error("上传文件过大：{}", e.getMessage());
        return ResultUtil.error(HttpStatus.PAYLOAD_TOO_LARGE, "上传文件过大，请压缩后重新上传");
    }

    // 处理参数校验异常（@NotBlank等注解触发）
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ResultUtil<Void>> handleValidException(MethodArgumentNotValidException e) {
        BindingResult bindingResult = e.getBindingResult();
        StringBuilder errMsg = new StringBuilder("参数校验失败：");
        for (FieldError fieldError : bindingResult.getFieldErrors()) {
            errMsg.append(fieldError.getField()).append("：").append(fieldError.getDefaultMessage()).append("，");
        }
        String msg = errMsg.substring(0, errMsg.length() - 1);
        log.error(msg);
        return ResultUtil.error(HttpStatus.BAD_REQUEST, msg);
    }

    // 处理系统异常
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ResultUtil<Void>> handleSystemException(Exception e) {
        log.error("系统异常：", e);
        return ResultUtil.error(HttpStatus.INTERNAL_SERVER_ERROR, ResultEnum.SYSTEM_ERROR);
    }
}