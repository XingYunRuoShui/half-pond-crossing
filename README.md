# 半塘　两岸灯会

一题完整的 Three.js 游戏开发任务。运河两岸高低不同，两座闸共用一个边池。把船送到对岸之后，还要把说好的水留给下一趟船。

## 先玩第四关

双击 [reference/HalfPond.html](reference/HalfPond.html) 即可离线玩八关。桌面版 Edge 已实测。需要支持 WebGL 2 的现代浏览器。选第四关，先向右、开底阀，再让甲闸回水和加水各一次。现在有电吗？点“提示”，随后撤回两步、等两拍，比较提示和顶栏电量。

### 用键盘重现第四关

每按一次等顶栏步数更新。表中的航迹是游戏记录的动作，和实际按键分开列。尤其要注意，航迹中的 R 表示右驶，键盘上的 R 用于重开。

|实际按键|此时的航迹|观察点|
|---|---|---|
|右方向、X、A、Q、H|RXaA|两座闸各 2，边池 1，余电 1。提示无法完成|
|Z、Z、空格、空格、H|RXTT|船位、水量、拍号和步数相同，余电 2。提示最少还需 6 步|
|右方向、A、A、W、W、右方向|RXTTRaaBBR|第 10 步到东岸，留 1 格水，电量 0|
|Z、H|RXTTRaaBB|回到第 9 步，再向右一步即可完成|

用 `node check/four.cjs` 可重放同一条操作链。对照[实际运行记录](proof/four.txt)及两张第四步画面。[等两拍](proof/dock0.webp)和[先回水再加](proof/dock1.webp)的差别在顶栏电量。

查看可编辑版时在本目录运行以下命令。

    node serve.cjs

终端给出本机 reference 与 starter 两个入口。默认端口 8188，端口占用时可在命令尾加 8192 等其他可用端口。仅绑定本机回环地址。关闭终端任务可停止。该服务只为本项目安全列举的本地资源提供 GET 和 HEAD，不含账号、存储或外部调用。无需安装项目包。原始模块版须从本地服务打开，单文件版可直接双击。

## 分发

给答题人 brief、starter、shared、vendor、serve.cjs 和 SOURCES.md。评阅人保留 reference、proof、check 和本页，避免把路线或答案交给答题人。

|入口|用途|
|---|---|
|[brief/Assignment.md](brief/Assignment.md)|原始故事、R1–R9、接口、失败原因和提交要求|
|[starter/START.md](starter/START.md)|有模型和关卡数据的可运行起始项目|
|[reference/index.html](reference/index.html)|八关参考实现，按钮、键盘、镜头、提示、撤回和重开|
|[check/Trials.md](check/Trials.md)|Agent 试玩方案和逐项 100 分评分表|
|[proof/notes.md](proof/notes.md)|规则调整、AI 辅助开发经过和实际试玩|
|[proof/HalfPond.mp4](proof/HalfPond.mp4)|730 帧，24 fps，1440 × 900，无声|
|[proof/results.txt](proof/results.txt)|规则检查的终端输出|
|[proof/trips.csv](proof/trips.csv)|八关的逐步参考路线|
|[SOURCES.md](SOURCES.md)|授权和依赖|

## 运行验收

    node check/locks.cjs

以上命令在项目根目录运行，使用随件参考实现。已实测 Node.js 24.18.0、Three.js 0.181.2、Windows x64 和 Edge。程序组 1–8 对应 R1–R8。R9 需要实际操作和目测。其他提交用另行说明的隔离环境与路径运行。

客户端只需浏览器。命令行运行和服务端只使用 Node 自带模块。单文件版由完整源码在制作时用 esbuild 0.25.11 打包，附 Three.js 许可。修改后可直接运行模块版。二者为同一份成品的两种打开方式。
