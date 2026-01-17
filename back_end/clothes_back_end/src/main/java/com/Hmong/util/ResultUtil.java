package com.Hmong.util;

// 统一返回结果（标准 HTTP 状态码 + 固定结构）

import com.Hmong.exception.ResultEnum;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ResultUtil<T> {
    /**
     * 是否成功
     */
    private boolean success;
    /**
     * 提示信息（成功或错误）
     */
    private String message;
    /**
     * 业务数据
     */
    private T data;
    /**
     * 业务错误码（可选），与 HTTP 状态码解耦，便于前端区分具体错误
     */
    private Integer errorCode;

    /**
     * 兼容旧前端的字段：code/msg
     * code: HTTP 状态码或业务码，msg: 同 message
     */
    private Integer code;
    private String msg;

    // ===== 成功响应 =====
    public static <T> ResponseEntity<ResultUtil<T>> ok(T data) {
        return ResponseEntity.ok(new ResultUtil<>(true, "OK", data, null, HttpStatus.OK.value(), "OK"));
    }

    public static <T> ResponseEntity<ResultUtil<T>> ok() {
        return ok(null);
    }

    public static <T> ResponseEntity<ResultUtil<T>> created(T data) {
        return ResponseEntity.status(HttpStatus.CREATED)
                // HTTP 201，但兼容旧前端的 code 判定，code 统一给 200
                .body(new ResultUtil<>(true, "Created", data, null, HttpStatus.OK.value(), "Created"));
    }

    public static ResponseEntity<Void> noContent() {
        return ResponseEntity.noContent().build();
    }

    // ===== 错误响应 =====
    public static <T> ResponseEntity<ResultUtil<T>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .body(new ResultUtil<>(false, message, null, status.value(), status.value(), message));
    }

    public static <T> ResponseEntity<ResultUtil<T>> error(HttpStatus status, ResultEnum resultEnum) {
        return ResponseEntity.status(status)
                .body(new ResultUtil<>(false, resultEnum.getMsg(), null, resultEnum.getCode(), status.value(), resultEnum.getMsg()));
    }

    public static <T> ResponseEntity<ResultUtil<T>> error(ResultEnum resultEnum) {
        HttpStatus status = mapToHttpStatus(resultEnum);
        return error(status, resultEnum);
    }

    private static HttpStatus mapToHttpStatus(ResultEnum resultEnum) {
        return switch (resultEnum) {
            case PARAM_ERROR, UPLOAD_FILE_EMPTY, UPLOAD_FILE_TYPE_ERROR -> HttpStatus.BAD_REQUEST;
            case DATA_NOT_FOUND -> HttpStatus.NOT_FOUND;
            case PERMISSION_DENIED -> HttpStatus.FORBIDDEN;
            case USER_NOT_FOUND -> HttpStatus.UNAUTHORIZED;
            case UPLOAD_FILE_FAIL, SYSTEM_ERROR -> HttpStatus.INTERNAL_SERVER_ERROR;
        };
    }
}