# Auth System

企业项目脱敏后的双角色身份认证公开演示版。项目保留动态表单、前端校验、图片压缩、资料预览与异步提交等实现，所有账号、接口和业务数据均已替换为本地 Mock。

## 功能

- 服务人员 / 雇主双角色切换，基于配置生成差异化表单
- 必填项、手机号、证件号与数值边界校验
- FileReader 读取图片，Canvas 限尺寸压缩并生成本地预览
- FormData 提交结构演示，包含 loading、防重复提交和失败重试
- localStorage 自动保存角色草稿
- 三步认证流程与移动端响应式布局

## 技术

JavaScript ES6+、HTML5/CSS3、Canvas、FileReader、FormData、localStorage、Promise 风格 Mock API。

## 运行

直接打开 `index.html`，或使用静态服务器：

```bash
npx serve .
```

## 脱敏说明

- 不包含企业名称、生产域名、数据库表名或内部页面参数
- 不上传文件到外部服务，不保存真实身份信息
- 请使用虚构信息体验表单流程
