package com.Hmong.exception;

// 业务异常枚举

import lombok.Getter;

@Getter
public enum ResultEnum {
    // 通用异常
    PARAM_ERROR(400, "参数错误"),
    DATA_NOT_FOUND(404, "数据不存在"),
    PERMISSION_DENIED(403, "权限不足，无法操作"),// 新增：权限不足

    // 上传异常
    UPLOAD_FILE_EMPTY(400, "未选择上传文件"),
    UPLOAD_FILE_TYPE_ERROR(400, "文件格式不支持，仅允许png/jpg/jpeg/webp"),
    UPLOAD_FILE_FAIL(500, "文件上传失败"),

    // 新增：用户不存在枚举项（用于登录时用户名不存在的场景）
    USER_NOT_FOUND(4001, "用户名不存在或密码错误"),
    // 系统异常
    SYSTEM_ERROR(500, "系统异常，请联系管理员");

    private final int code;
    private final String msg;

    ResultEnum(int code, String msg) {
        this.code = code;
        this.msg = msg;
    }
}