# TokenScope 演示录制脚本（≤3 分钟）

固定演示币：**BONK**（主演示，结论 MODERATE RISK）→ **ETCHY**（高风险对照，结论 HIGH RISK）。
录制前先各跑一遍预热（确认网络与额度正常），录制时用同一命令重跑，终端字体调大。

| 时间 | 画面 | 解说词（照念） |
|---|---|---|
| 0:00–0:20 | 终端，项目目录 | "这是 TokenScope，一个给 Solana 长尾代币做尽调的 AI agent。输入一个代币，它自己拉数据、逐项检查、出一份每个数字都能溯源的备忘录。" |
| 0:20–0:35 | 敲命令 `node src/agent.js BONK` 回车 | "我输入 BONK。它先探测 API 权益，然后并发拉五路数据：行情、代币信息和安全标记、池子、头部持有人、还有全网新池。" |
| 0:35–1:05 | 备忘录滚到 Market snapshot 与 Narrative | "几秒钟，备忘录出来了。总评 MODERATE RISK。上面这段是叙事层写的风险综述，它只能引用检查结果里的数字，自己编不出来。" |
| 1:05–1:35 | 滚到 liquidity 与 holder_concentration 两节 | "逐项看：流动性 OK，20 个池子合计 72 万美元——注意，这个数是逐池累加的；持有人集中度 CAUTION，前 10 个钱包占了 41%，这是 BONK 唯一被扣分的地方。" |
| 1:35–1:55 | 滚到 Data quality notes | "还有一个细节：代币端点自带的流动性总数是个 145 位的天文数字，明显是脏数据。TokenScope 直接弃用它、只用逐池求和，并在备忘录里写明——不藏数据问题。" |
| 1:55–2:30 | 敲 `node src/agent.js S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa`（ETCHY） | "换一个刚上线几小时的长尾币 ETCHY。池子 7.5 万美元、一天成交 17 万——跑得太热了。" |
| 2:30–2:50 | ETCHY 备忘录 HIGH RISK 与 new_pool_anomalies 节 | "总评 HIGH RISK：池子建好不到一天、成交额超过 10 万，新池异常直接亮红灯。这正是长尾市场最常见的坑。" |
| 2:50–3:00 | 回到 BONK 备忘录任意一行 source 标注 | "最后一个点：备忘录里每个数字后面都带端点地址和拉取时间。尽调的第一原则——不信任何没出处的数字。TokenScope，谢谢观看。" |

录制注意：
- 两条命令都已在 2026-12-09 实跑通过（BONK 用 ticker、ETCHY 用 mint），输出存 `samples/`。
- 若录制时 ETCHY 已无数据（长尾币可能已死），备胎用 EVILcoin 的 mint `3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump`（流动性 $475.99 → HIGH RISK），或直接展示 `samples/` 里存档的备忘录。
- 终端里不要露出 keys.env 内容；录制前 `clear` 一次屏幕。
