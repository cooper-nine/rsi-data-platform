# 第四周前端启动

十个逐题画布请求位于 [examples/week4](examples/week4/)。每份请求都包含画布和单题 `target`，可通过本机页面的 `/test/week4/launch` 接口启动。

评审可从总交付仓库用一条 PowerShell 命令启动画布，检查节点顺序、归档数据或使用自己的 Key 实跑。 [评审快速启动](https://github.com/cooper-nine/rsi-skilllearnbench-week4/blob/main/RUN.md#评审快速启动)

使用 Node.js 24.15.0 和 pnpm 10.34.9。将 [Visual 依赖](https://github.com/cooper-nine/rsi-data-visual) 克隆到本仓库同级的 `rsi-flow-visual` 目录，其中包含前端引用的 `dist/index.js`。

```powershell
pnpm install --frozen-lockfile
$env:RSI_FLOW_BACKEND_URL = 'http://127.0.0.1:39912'
$env:RSI_WEEK4_TOKEN = '<与后端一致的本地令牌>'
pnpm dev --hostname 127.0.0.1 --port 3020
```

浏览器打开 `http://127.0.0.1:3020/test/week4`。在下拉菜单中依次打开地震、金融、GDP、股票画布并保存。选择一道题，点击「从原始输入运行」。出现运行 ID 表示后端已接收，整题结果要等 Docker 官方脚本完成。正式构建使用 `pnpm build` 和 `pnpm start --hostname 127.0.0.1 --port 3020`，启动进程使用相同环境变量。

[后端和详细验收入口](https://github.com/cooper-nine/rsi-skilllearnbench-week4)
