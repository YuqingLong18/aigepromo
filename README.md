# AIGE 内容评审

一个带邀请码保护的内部评审站点，用于课程视频、推广视频、认知自治视频和中文配音候选人的评分与反馈。

项目运行于标准 Node.js 环境，评审记录保存在本地 SQLite 数据库中。

## 本地运行

需要 Node.js 22.13 或更高版本。

```sh
npm ci
cp .env.example .env.local
npm run dev
```

编辑 `.env.local` 并填写：

```dotenv
INVITE_CODE=访客邀请码
SESSION_SECRET=至少32字节的随机值
ADMIN_CODE=结果查看码
DATABASE_PATH=./data/aigepromo.sqlite
```

生成安全的会话密钥：

```sh
openssl rand -hex 32
```

访问 `http://localhost:3000`。评审结果位于 `/results`。

## 课程视频（课程展示）

课程展示页按「学段 → 章节 → 课」列出 ai-literacy-zh 项目里全部做好的课程视频（目前 124 课，约 342 分钟）。
视频不进 git：`scripts/sync-lessons.mjs` 把 1080p 母版重新压成 720p（约 2.5 MB/分钟，全部约 0.8 GB）放进 `media/lessons/`，
并更新 `lib/lessons.json`（课程目录，需要提交）。只有母版比网页版新的课才会重新压缩。

```sh
node scripts/sync-lessons.mjs ../ai-literacy-zh      # 压缩新的或改过的课，更新目录
bash scripts/push-media.sh user@host:/srv/aigepromo  # 只上传有变化的视频
```

然后照常提交并部署代码（`lib/lessons.json` 要和服务器上的视频一致）。视频由应用从 `MEDIA_DIR`（默认 `./media`）读取，
只有输入过邀请码的评审者能看到。评审意见按课保存：总体评价、整体意见、带时间点和问题类型的修改建议，以及当时的视频版本日期。

## 生产构建

```sh
npm ci
npm run build
HOSTNAME=0.0.0.0 INVITE_CODE=... SESSION_SECRET=... ADMIN_CODE=... DATABASE_PATH=/var/lib/aigepromo/aigepromo.sqlite npm start
```

应用第一次访问数据库时会自动创建表。数据库所在目录必须可由运行应用的用户写入。

## Docker Compose

```sh
cp .env.example .env
# 填写 .env 中的三个密钥
docker compose up -d --build
```

服务只监听宿主机的 `127.0.0.1:3000`。SQLite 文件保存在 Docker 的 `aige_data` 持久卷中。使用 [deploy/nginx.conf.example](./deploy/nginx.conf.example) 作为反向代理配置起点，并在正式使用时配置 HTTPS。

升级代码时：

```sh
git pull
docker compose up -d --build
```

请定期备份 SQLite 数据库；复制数据库文件前应暂停应用，或使用 SQLite 的在线备份机制。更完整的部署与仓库说明见 [SELF_HOSTING.md](./SELF_HOSTING.md)。
