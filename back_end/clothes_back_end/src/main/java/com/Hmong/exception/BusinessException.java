package com.Hmong.exception;

// 业务异常类，携带业务错误码与建议的 HTTP 状态码

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class BusinessException extends RuntimeException {
    private final int code;
    private final String msg;
    private final HttpStatus status;

    public BusinessException(ResultEnum resultEnum) {
        this(resultEnum, HttpStatus.BAD_REQUEST);
    }

    public BusinessException(ResultEnum resultEnum, HttpStatus status) {
        this.code = resultEnum.getCode();
        this.msg = resultEnum.getMsg();
        this.status = status;
    }

    public BusinessException(int code, String msg) {
        this(code, msg, HttpStatus.BAD_REQUEST);
    }

    public BusinessException(int code, String msg, HttpStatus status) {
        this.code = code;
        this.msg = msg;
        this.status = status;
    }
}