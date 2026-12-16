# 开发与测试指南

本指南覆盖 `dsh-plugin-mindgraph` 的构建、测试、打包与本地安装。

## 1. 目录结构

```
dsh-plugin-mindgraph/
├── src/                    # 宿主端（Node）+ src/client（浏览器）
├── tests/                  # 单元测试与组合测试
├── scripts/
│   ├── dev.mjs             # 本地开发：起 dsh web + tsdown --watch
│   └── check-dist.mjs      # prepack 产物检查
├── docs/                   # 设计草稿、架构与本文档
├── cordis.patch.yml        # profile 层插入的 Loader 行
├── icon.svg                # 插件清单图标
├── locale/*.json           # 插件名称与简介
└── lib/                    # 构建产物（打包发布，不提交）
```

## 2. 构建

宿主端与浏览器端由同一份 `tsdown.config.ts` 构建：

```sh
pnpm build        # = pnpm bundle，产物写入 lib/
pnpm watch        # 监听源码重建
```

产物：

- `lib/index.js`：宿主端插件入口（Loader 导入）；
- `lib/client.js`：浏览器模块，通过 `window.__ModuleLoader__.load({ id: '<包名>' })` 注册；
- `lib/types/**`：TypeScript 声明；
- `locale/`、`icon.svg`、`cordis.patch.yml`、`docs/` 随 `files` 发布。

重新构建客户端后，`lib/client.js` 中的模块 id 必须等于 `package.json` 的包名；`scripts/check-dist.mjs` 会检查这一点。

## 3. 测试

```sh
pnpm test         # vitest run
```

测试分层：

- `tests/*.client.spec.ts(x)`：浏览器端纯函数与组件（jsdom）；
- `tests/*.host.spec.ts`：宿主端插件组合、路由与画布文档服务。

纯函数模块（布局、引用、节点标签、工具行呈现、提问 store、graph API 客户端等）有完整单测；ReactFlow 组件与宿主路由层靠组合测试与浏览器实测。

## 4. 本地安装

DSH 通过 profile 安装插件 bundle。开发时可以直接链接源码目录：

```sh
dsh plugin --profile web add ./path/to/dsh-plugin-mindgraph
```

`dsh plugin add` 会把包加入 `$DSH_HOME/profiles/web/package.json` 的依赖与 `dsh.profile.bundles`，`cordis.patch.yml` 随即生效。安装或更新后重启 DSH：宿主端随服务器进程加载，浏览器端在页面刷新后出现。

也可以先打包成 tarball 再安装：

```sh
pnpm pack
dsh plugin --profile web add ./dsh-plugin-mindgraph-0.1.2-alpha.3.tgz
```

`pnpm pack` 会触发 `prepack`，由 `scripts/check-dist.mjs` 校验产物是否存在、模块 id 是否与包名一致，并把 `workspace:` 依赖改写为实际版本范围。

## 5. 发布

1. 更新 `version`（预发布版本使用 `-alpha.N` / `-rc.N` 后缀）。
2. 确认 `engines.dsh` 与目标 DSH 版本匹配（当前 `>=0.2.0-0 <0.3.0`）。
3. 运行 `pnpm build && pnpm test`。
4. `pnpm publish` 或 `pnpm pack` 后上传 tarball。
5. 如需进入插件市场，在索引文件中登记包名、版本与 `engines.dsh`。

`package.json` 中共享运行时的 DSH 包声明在 `peerDependencies`，由运行中的 DSH 提供同一份实例；`devDependencies` 里保留 workspace 版本，供本地类型检查与构建使用。

## 6. 常见问题

- **画布标签不出现**：确认 profile 的 `dsh.profile.bundles` 包含 `dsh-plugin-mindgraph`，且已重启 DSH。
- **提问返回 503**：画布提问使用 agent 默认模型，需要先在 DSH 中配置模型。
- **修改了宿主端代码但没生效**：宿主端不会热重载，需重启 DSH；浏览器端刷新页面即可。
