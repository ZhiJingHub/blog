---
title: fnm 与 pnpm 安装教程（Windows 11 + PowerShell）
date: 2026-12-26
description: 在 Windows 11 上搭建 Node 开发环境：fnm 管理 Node 版本，pnpm 作为包管理器，安装目录统一放 D:\Dev。包含国内镜像配置、执行策略、PowerShell 5.1 与 7 的 profile 适配，文中命令均已验证。
image: ''
pinned: false
draft: false
updated: 2026-12-26
tags:
  - Node.js
  - pnpm
  - fnm
  - PowerShell
author: ''
---

在 Windows 11 上搭建 Node 开发环境，本文采用：fnm 管理 Node 版本，pnpm 作为包管理器，安装目录统一放在 `D:\Dev`，全程以普通用户身份操作，无需管理员权限。文中命令均已在 Windows 11 上验证。

## 一、目录规划

```text
D:\Dev\fnm\          ← 各版本 Node（fnm 读取 FNM_DIR 环境变量）
D:\Dev\pnpm-store\   ← pnpm 依赖仓库（store-dir）
D:\Dev\projects\     ← 项目目录
```

路径可按个人习惯调整，唯一需要遵守的约束是：pnpm 仓库与项目目录位于同一磁盘（原因见第四节）。

## 二、安装 fnm

```powershell
winget install Schniz.fnm
```

安装完成后**新开一个终端**（环境变量修改需重新打开终端才生效）。

将 Node 安装目录设为 `D:\Dev`：

```powershell
[System.Environment]::SetEnvironmentVariable("FNM_DIR", "D:\Dev\fnm", "User")
```

配置 Node 下载国内镜像。不配置时 fnm 直接从 nodejs.org 下载，在国内网络环境下容易超时：

```powershell
[System.Environment]::SetEnvironmentVariable("FNM_NODE_DIST_MIRROR", "https://npmmirror.com/mirrors/node", "User")
```

上述为 npmmirror 的官方 Node 镜像。

接下来处理一个容易遗漏的问题：Windows 11 默认的执行策略会拦截 `$PROFILE` 中的脚本。

::caution
典型症状：新开终端后 `fnm`、`node` 均无法识别，但 `where.exe fnm` 能找到可执行文件。原因是执行策略拦截了 `$PROFILE`，先放开：
::

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

然后在 `$PROFILE` 中追加一行，使每次打开终端自动加载 fnm：

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
```

两点说明：

- 保留 `--use-on-cd`：进入项目目录时自动读取 `.nvmrc` / `.node-version` 并切换版本，官方文档明确推荐该选项
- 保留 `--shell powershell`：fnm 自动推断 shell 时可能出错，显式指定更稳妥

追加完成后，在**日常实际使用的那个终端**中验证（PowerShell 5.1 与 7 的 profile 文件不同，见第八节）：

```powershell
Get-Command fnm
```

能输出路径即配置成功。

## 三、Node

安装当前 LTS。截至 2026 年为 26.x「Lithium」，2026 年 10 月底转为 Active LTS，支持至 2029-04-30，适合长期项目使用：

```powershell
fnm install --lts
```

项目需要固定版本时安装指定版本，配合项目根目录的 `.nvmrc`：

```powershell
fnm install 26
```

设置默认版本，保证未进入项目目录的终端也能直接使用 node：

```powershell
fnm default lts-latest
```

```powershell
node -v
```

输出版本号即正常。常用操作：

- 项目钉版本：根目录放置 `.nvmrc`，内容写 26。旧教程中的 22 已进入维护期（支持至 2027-04-30），新项目建议直接使用 26 LTS
- 兼容仍在使用 `nvm` 的旧脚本：`$PROFILE` 中追加 `function nvm { fnm $args }`
- 查看已安装版本：`fnm list`
- 卸载某个版本：`fnm uninstall 20`

## 四、pnpm

背景说明：Node 25 起官方发行版不再包含 corepack（25.0.0 changelog 原话 "stop distributing Corepack"），因此 pnpm 需通过 npm 安装。

安装时指定国内源，否则该次安装会走 npmjs 官方源，国内环境容易超时：

```powershell
npm i -g pnpm --registry=https://registry.npmmirror.com
```

`--registry` 参数只影响当次安装，不会修改全局配置。

```powershell
pnpm -v
```

验证完成后，将依赖仓库指向 D 盘、源切换为国内：

```powershell
pnpm config -g set store-dir D:\Dev\pnpm-store
pnpm config -g set registry https://registry.npmmirror.com
```

（`pnpm config` 支持 `-g` / `--global` 参数。）

::tip
**store 与项目必须同盘**：pnpm 通过硬链接节省空间，硬链接无法跨磁盘、跨文件系统，跨盘后会退化为复制，空间优势失效。此为 pnpm 官方 FAQ 的明确说明。
::

另需留意：fnm 的全局包按 Node 版本隔离，切换到新的 Node 大版本后，需在该版本下重新执行 `npm i -g pnpm --registry=https://registry.npmmirror.com`（耗时数秒）。

## 五、更新维护

- fnm：`winget upgrade Schniz.fnm`，一年数次
- Node：每月执行 `fnm install --lts`，安全补丁包含其中
- pnpm：`npm i -g pnpm@latest --registry=https://registry.npmmirror.com`

## 六、常见问题

1. 提示 corepack 无法识别 → Node 25+ 已不含 corepack，按第四节使用 npm 安装 pnpm
2. 新开终端 `fnm` / `node` 无法识别，但 `where.exe fnm` 正常 → 执行策略拦截了 `$PROFILE`：执行 `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` 后重开终端
3. `node` 无法识别 → 检查 `$PROFILE` 中 `fnm env` 一行是否仍在，再执行 `fnm install --lts` + `fnm default lts-latest`，重开终端
4. 系统同时安装 PowerShell 5.1 与 7，默认终端中 `node` 无法识别 → 激活行写入了另一个版本的 profile（两者是不同文件），见第八节
5. `where.exe node` 指向 `C:\Program Files\nodejs` → 系统 PATH 中存在旧版 Node，优先于 fnm 生效，需从环境变量中移除
6. 下载缓慢或超时 → 确认 `FNM_NODE_DIST_MIRROR` 与 pnpm 国内源均已配置

## 七、一键脚本

如需一步完成，新开一个终端，将以下内容整体粘贴执行：

```powershell
# 1) 安装 fnm
winget install Schniz.fnm

# 2) Node 目录放 D:\Dev + 国内镜像
[System.Environment]::SetEnvironmentVariable("FNM_DIR", "D:\Dev\fnm", "User")
[System.Environment]::SetEnvironmentVariable("FNM_NODE_DIST_MIRROR", "https://npmmirror.com/mirrors/node", "User")

# 3) 放开执行策略 + 终端自动加载 fnm（在你日常使用的终端中运行）
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
$activation = 'fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression'
if (-not (Test-Path (Split-Path $PROFILE))) { New-Item -ItemType Directory -Force (Split-Path $PROFILE) | Out-Null }
if (-not (Test-Path $PROFILE)) { New-Item -ItemType File -Path $PROFILE -Force | Out-Null }
if (-not (Select-String -Path $PROFILE -SimpleMatch $activation -Quiet)) { Add-Content $PROFILE $activation }

# 4) Node LTS + pnpm（新开终端执行；pnpm 安装走国内源）
fnm install --lts
fnm default lts-latest
npm i -g pnpm --registry=https://registry.npmmirror.com
pnpm config -g set store-dir D:\Dev\pnpm-store
pnpm config -g set registry https://registry.npmmirror.com

# 5) 验证（node 无法识别时参考第六节）
Get-Command fnm, node, pnpm
node -v; pnpm -v; pnpm store path
```

第 3 步中的若干 `if` 语句为兜底逻辑：开启 OneDrive 同步的机器上 `$PROFILE` 目录与文件可能不存在，脚本会自动创建；重复执行不会产生重复行。

## 八、PowerShell 5.1 与 7：选对 profile

fnm 对 5.1 与 7 均有支持（官方 README 列出两种 profile 路径，未弃用 5.1），使用 5.1 没有问题。需要注意的是 profile 文件——两个终端的 `$PROFILE` 是**两个不同的文件**：

```text
PS 5.1 (Windows PowerShell): %USERPROFILE%\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1
PS 7 (pwsh):                %USERPROFILE%\Documents\PowerShell\Microsoft.PowerShell_profile.ps1
```

一键脚本中的 `$PROFILE` 只写入「当前打开的终端」对应的 profile。常见问题：在 5.1 中执行安装脚本、日常却打开 pwsh（7），激活行落在 5.1 的 profile 中，pwsh 里便无法找到 node。处理方法：在实际使用的终端中重新执行第 3 步的 `$PROFILE` 一行式，再用 `Get-Command fnm` 验证。

另：微软已将 Windows PowerShell 5.1 置于维护模式（不再新增功能），新系统的方向是 PowerShell 7（跨平台、持续更新）。如需统一使用 7：

```powershell
winget install Microsoft.PowerShell
```

安装后开始菜单中的「PowerShell」即为 7.x，在 pwsh 中补上 `$PROFILE` 一行即可。

## 参考链接

- fnm（Node 版本管理器）：<https://github.com/Schniz/fnm>
- npmmirror（Node 与 npm 国内镜像）：<https://npmmirror.com/>
- pnpm FAQ（store 与硬链接说明）：<https://pnpm.io/faq>
- Node.js 发布周期（LTS 时间表）：<https://nodejs.org/en/about/releases/>
- PowerShell 7：<https://learn.microsoft.com/en-us/powershell/>
