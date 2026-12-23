# PLAVE · Happy Anniversary

[进入 PLAVE 周年生咖](https://plli0311.github.io/plave-/)

推开玻璃门，和五只 MMMM 一起过周年。你可以拖动它们相遇、选一位一日咖啡师、翻看小卡视频、打开信箱，或者在唱片机里选歌。

## 逛店

- 拖动空白处旋转，双指或滚轮缩放。轻点 MMMM、来回摸摸或长按，观察它们的反应。
- 点蛋糕后可以长按吹灭蜡烛，也可以主动开启麦克风吹气。声音只在设备上检测。
- 点墙上挂画可更换本机显示的图片。唱片机按顺序循环 6 首歌，从《凤仙花（八音盒版）》到《BBUU! (Christmas Ver.)》。

## 本地运行

使用支持 WebGL 2 的浏览器打开 `index.html`。如需在本机启动预览服务，安装 Node.js 后在仓库根目录运行以下命令。

```sh
npm run check
npm start
```

打开终端输出的本地地址。手机麦克风功能请使用上方的 HTTPS 链接。

## 修改与发布

本仓库为 V32 的网站文件和可编辑源码。歌单、信件、电视轮播和小卡视频配置在 `content.js`，场景与交互源码在 `src/`。修改源码后运行以下命令并保留更新后的 `js/app.js`。

```sh
npm ci
npm run build
npm run check
```

### 更新 GitHub Pages

仓库采用 `main` 保存源码，`gh-pages` 根目录作为 Pages 发布源。页面使用相对路径，保留根目录的 `.nojekyll`。修改并检查后，在 `main` 提交需要公开的文件，再运行以下命令。

```sh
git push origin main
git push origin main:gh-pages
```

GitHub Pages 会在发布分支更新后自动部署。可在 [Actions](https://github.com/plli0311/plave-/actions) 查看 Pages 部署状态，在 [Settings → Pages](https://github.com/plli0311/plave-/settings/pages) 核对访问地址。不要提交密码、令牌、本地配置或未经确认的私人素材。

GitHub Pages 和 Sites 是两份独立部署。以上步骤只更新 GitHub Pages。线上使用独立的模型和图片文件，仓库额外保留了双击打开页面所需的离线资源。

## 署名

基于 [birthday-cafe-template](https://github.com/cesiqoo814-png/birthday-cafe-template) 改编。请参阅 [LICENSE](LICENSE) 和 [素材来源与使用许可](THIRD_PARTY_NOTICES.md)。音乐、影像等素材保留各自的权利归属。
