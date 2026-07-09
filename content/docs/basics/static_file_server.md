---
summary: 使用 @adonisjs/static 包从给定目录提供静态文件。
---

# 静态文件服务器

你可以使用 `@adonisjs/static` 包从给定目录提供静态文件。该包附带一个中间件，你必须将其注册到[服务端中间件栈](./middleware.md#server-middleware-stack) 中以拦截 HTTP 请求并提供文件。

## 安装

该包已预配置在 `web` 启动套件中。不过，你可以像下面这样在其他启动套件中安装并配置它。

使用以下命令安装并配置该包：

```sh
node ace add @adonisjs/static
```

::::disclosure{title="查看 add 命令执行的步骤"}

1. 使用检测到的包管理器安装 `@adonisjs/static` 包。

2. 在 `adonisrc.ts` 文件中注册以下 service provider。

    ```ts
    {
      providers: [
        // ...其他 providers
        () => import('@adonisjs/static/static_provider')
      ]
    }
    ```

3. 创建 `config/static.ts` 文件。

4. 在 `start/kernel.ts` 文件中注册以下中间件。

    ```ts
    server.use([
      () => import('@adonisjs/static/static_middleware')
    ])
    ```

::::

## 配置

静态中间件的配置存储在 `config/static.ts` 文件中。

```ts
import { defineConfig } from '@adonisjs/static'

const staticServerConfig = defineConfig({
  enabled: true,
  etag: true,
  lastModified: true,
  dotFiles: 'ignore',
})

export default staticServerConfig
```

<dl>

<dt>

  enabled

</dt>

<dd>

在不从中间件栈中移除中间件的情况下，临时启用或禁用它。

</dd>

<dt>

  acceptRanges

</dt>

<dd>

`Accept-Range` 头允许浏览器恢复被中断的文件下载，而不是尝试重新下载。你可以通过将 `acceptsRanges` 设为 `false` 来禁用可恢复下载。

默认为 `true`。

</dd>

<dt>

  cacheControl

</dt>

<dd>

启用或禁用 [Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) 头。当 `cacheControl` 被禁用时，`immutable` 和 `maxAge` 属性将被忽略。

```ts
{
  cacheControl: true
}
```

</dd>


<dt>

  dotFiles

</dt>

<dd>

定义如何处理对 `public` 目录中点文件（dot file）的请求。你可以设置以下选项之一。

- `allow`：像其他文件一样提供点文件。
- `deny`：以 `403` 状态码拒绝请求。
- `ignore`：假装文件不存在，并以 `404` 状态码响应。

```ts
{
  dotFiles: 'ignore'
}
```

</dd>


<dt>

  etag

</dt>

<dd>

启用或禁用 [etag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/ETag) 的生成。

```ts
{
  etag: true,
}
```

</dd>

<dt>

  lastModified

</dt>

<dd>

启用或禁用 [Last-Modified](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Last-Modified) 头。文件的 [stat.mtime](https://nodejs.org/api/fs.html#statsmtime) 属性被用作该头的值。

```ts
{
  lastModified: true,
}
```

</dd>


<dt>

  immutable

</dt>

<dd>

为 `Cache-Control` 头启用或禁用 [immutable](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control#immutable) 指令。默认情况下，`immutable` 属性是禁用的。

如果启用了 `immutable` 属性，你必须定义 `maxAge` 属性才能启用缓存。

```ts
{
  immutable: true
}
```

</dd>

<dt>

  maxAge

</dt>

<dd>

定义 `Cache-Control` 头的 [max-age](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control#max-age) 指令。该值应以毫秒为单位，或是一个时间表达式字符串。

```ts
{
  maxAge: '30 mins'
}
```

</dd>

<dt>

  headers

</dt>

<dd>

一个返回要在响应上设置的头对象的函数。该函数接收文件路径作为第一个参数，[文件状态](https://nodejs.org/api/fs.html#class-fsstats) 对象作为第二个参数。

```ts
{
  headers: (path, stats) => {
    if (path.endsWith('.mc2')) {
      return {
        'content-type': 'application/octet-stream'
      }
    }
  }
}
```

</dd>


</dl>

## 提供静态文件

一旦中间件被注册，你就可以在 `public` 目录内创建文件，并通过文件路径在浏览器中访问它们。例如，`public/css/style.css` 文件可以使用 `http://localhost:3333/css/style.css` 这个 URL 访问。

`public` 目录中的文件不会使用资源打包器编译或构建。如果你想编译前端资源，必须将它们放在 `resources` 目录中，并使用[资源打包器](../basics/vite.md)。

## 将静态文件复制到生产构建

存储在 `/public` 目录中的静态文件会在你运行 `node ace build` 命令时自动复制到 `build` 文件夹。

复制公共文件的规则定义在 `adonisrc.ts` 文件中。

```ts
{
  metaFiles: [
    {
      pattern: 'public/**',
      reloadServer: false
    }
  ]
}
```
