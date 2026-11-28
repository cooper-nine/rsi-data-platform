# 十个案例

本目录收录 case01–case10 的前端保存后的画布启动请求。编号、官判及逐题分析见[总交付索引](https://github.com/cooper-nine/rsi-skilllearnbench-week4/tree/main/results/cases)。

启动总交付仓库的评审页面后，可把任一案例以归档回放模式提交给前端路由：

```powershell
$base = 'http://127.0.0.1:3020'
$case = Get-Content .\examples\week4\case01.json -Raw | ConvertFrom-Json
$case.mode = 'review'
Invoke-RestMethod "$base/test/week4/launch" -Method Post -Headers @{Origin=$base} `
    -ContentType 'application/json; charset=utf-8' -Body ($case | ConvertTo-Json -Depth 30 -Compress)
```

`review` 校验所选画布并读取已归档结果。JSON 自带的 `fresh` 模式用于启用实跑后的新试次。
