# 部署到手机（免费、离线可用、不需要同一 WiFi）

把 App 免费部署到 Vercel，得到一个网址；手机在**任何网络**打开，"添加到主屏幕"后即可像 App 一样使用，**断网也能用**。

---

## 一次性部署（约 3 分钟）

在项目目录打开终端（PowerShell），执行：

```powershell
cd "E:\badmintonandgym teacher"
npm run build
npx vercel --prod
```

第一次运行 `npx vercel` 会问你几个问题，按下面回答：

| 提示 | 怎么选 |
| --- | --- |
| `Set up and deploy?` | 回车（Yes） |
| `Which scope?` | 回车（选你的账号） |
| `Link to existing project?` | 输入 `n` 回车 |
| `What's your project's name?` | 回车（用默认名）或自定义 |
| `In which directory is your code located?` | 回车（`./`） |
| 其余构建设置 | 已被 `vercel.json` 自动识别，一路回车 |

**登录**：如果还没登录，它会让你选 GitHub / Google / 邮箱登录，按提示在浏览器里点一下确认即可（Vercel 免费版 Hobby 足够用）。

完成后终端会输出一个网址，形如：

```
https://badminton-fitness-coach-xxxx.vercel.app
```

这就是你的 App 地址。

---

## 装到手机

1. 手机浏览器（安卓用 Chrome）打开上面的网址。
2. 右上角菜单 → **「添加到主屏幕 / 安装应用」**。
3. 桌面出现「羽球健身」图标，点开就是全屏 App。
4. 第一次联网打开后会自动缓存，**之后断网也能正常用**；数据存在手机本地。

---

## 以后更新（改了代码后）

```powershell
cd "E:\badmintonandgym teacher"
npx vercel --prod
```

手机端下次联网打开会自动更新到最新版。

---

## 备选：完全零命令行（Netlify Drop）

不想用命令行的话：

1. 先 `npm run build`，会生成 `dist` 文件夹。
2. 打开 https://app.netlify.com/drop ，把整个 `dist` 文件夹拖进网页。
3. 立刻得到一个网址，手机打开即可。
   （缺点：每次更新要重新拖；网址较随机。）
