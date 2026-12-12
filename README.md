# 终端笔记

一个默认深色的中文终端风 Hugo 博客，包含文章归档、分类、标签、浏览器全文搜索、RSS 和 giscus 评论接入。初始内容是五篇原创示例。

## 本地运行

安装 [Hugo 0.172.1](https://github.com/gohugoio/hugo/releases/tag/v0.172.1)，然后在项目目录运行：

```sh
hugo server
```

打开 `http://localhost:1313`。`hugo server -D` 可以预览草稿。正式构建执行 `hugo --minify`，输出到 `public/`。

## 写文章

```sh
hugo new content posts/my-first-note.md
```

在 `content/posts/` 编辑正文、日期、摘要、分类和标签。将 `draft` 改成 `false` 后发布。已经发布的文章保留原路径，可以维持现有链接和评论。站名和简介在 `hugo.toml`，关于页在 `content/about.md`。

## GitHub 和 Cloudflare Pages

把项目源码推送到 GitHub 的 `main` 分支。将 GitHub 仓库导入 Cloudflare Pages 项目，使用以下设置：

| Cloudflare Pages 设置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 构建命令 | `sh scripts/build-pages.sh` |
| 构建输出目录 | `public` |
| 根目录 | 仓库根目录 |
| `HUGO_VERSION` | `0.172.1`，生产和预览都设置 |
| `SITE_URL` | 生产站固定地址，例如 `https://你的项目名.pages.dev` |

生产构建用 `SITE_URL` 生成 RSS、网站地图和规范网址。分支预览使用 Cloudflare 提供的 `CF_PAGES_URL`。项目构建成功后，向 `main` 推送改动就会自动部署。

[Cloudflare Pages 的 Hugo 指南](https://developers.cloudflare.com/pages/framework-guides/deploy-a-hugo-site/) · [Git 集成](https://developers.cloudflare.com/pages/get-started/git-integration/)

## 评论

评论已配置到 [本仓库的 Discussions](https://github.com/hanyongyan/terminal-notes-blog/discussions)，每篇文章通过路径关联到 `Announcements` 分类下的一条讨论。

更换评论仓库时，在新的公开仓库启用 Discussions，并仅为该仓库安装 [giscus GitHub App](https://github.com/apps/giscus)。在 [giscus 配置页](https://giscus.app/zh-CN) 选择仓库、讨论分类和 `pathname` 映射，把生成的字段对应填入 `hugo.toml`。

| giscus 字段 | `[params.comments]` 配置键 |
| --- | --- |
| `data-repo` | `repo` |
| `data-repo-id` | `repoID` |
| `data-category` | `category` |
| `data-category-id` | `categoryID` |

重新构建后，文章页会加载评论。访客用 GitHub 登录后可留言。评论随站点切换深浅主题，发稿时可以在文章头部使用 `comments: false` 关闭单篇评论。
