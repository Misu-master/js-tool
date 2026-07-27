# Penny OMS 工单接口拦截脚本

这是一个 Tampermonkey 用户脚本，用于在 Penny OMS 页面中拦截
`/api/api/ITOrder/getMyOrdersByType` 请求，并返回空的工单列表。

## 功能

- 拦截 `XMLHttpRequest` 请求，并覆盖 `responseText`、`response` 与 `responseJSON`。
- 拦截 Fetch API 请求，返回 JSON 响应 `{ "code": 0, "msg": "ok", "data": [] }`。
- 在页面已加载 jQuery 时，对命中的 jQuery 请求进行额外响应覆盖。
- 在页面脚本执行前运行，尽量避免原始请求结果被页面逻辑使用。
- 支持 SPA 单页应用，监听 URL 变化并自动重新注入拦截逻辑。

## 安装

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. **打开 Tampermonkey 设置，确保启用"允许用户脚本选项"**（如下图所示）。
3. 打开 Tampermonkey 管理面板，新建脚本。
4. 将 [`oms-order-interceptor.js`](oms-order-interceptor.js) 的完整内容复制进去并保存。
5. 打开或刷新 `http://192.168.3.128:9903/` 下的页面。

### 启用"允许用户脚本选项"

![启用允许用户脚本选项](../Snipaste_2026-07-27_11-33-30.png)

> 如果未启用此选项，脚本可能无法正常执行，控制台会提示"此脚本还未被执行"。

## 验证

打开浏览器开发者工具：

1. 在 Network 面板中触发工单列表加载。
2. 确认请求 URL 包含 `/api/api/ITOrder/getMyOrdersByType`。
3. 在 Console 面板确认出现"[接口拦截] 命中目标Fetch请求"或"[接口拦截] 命中目标XHR请求"日志。
4. 确认页面接收到的结果为 `data: []`。

## 配置

脚本元信息中的 `@match` 当前匹配：

```text
*://192.168.3.128:9903/*
*://192.168.3.128/*
```

支持 `http` 和 `https` 协议。如需在其他环境使用，请在脚本中将 `@match` 改为对应的协议、主机和端口。目标接口路径由 `TARGET_URL_PATH` 定义。

## 注意事项

- 此脚本会改变页面看到的工单接口响应，仅应在获得授权的测试、调试或演示环境使用。
- 停用或删除 Tampermonkey 中的脚本即可恢复页面原有请求行为。
- 如果页面是单页应用（SPA），脚本会自动监听 URL 变化，无需手动刷新。