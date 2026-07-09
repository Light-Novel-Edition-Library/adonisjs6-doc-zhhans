---
summary: 了解如何在 AdonisJS 中实现 CORS 以保护你的应用。
---

# CORS

[CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) 帮助你保护应用免受浏览器环境中由脚本触发的恶意请求。

例如，如果从一个不同的域向你的服务器发送了 AJAX 或 fetch 请求，浏览器会拦截该请求并抛出 CORS 错误，并期望你实现一项 CORS 策略（如果你认为应该允许该请求）。

在 AdonisJS 中，你可以使用 `@adonisjs/cors` 包实现 CORS 策略。该包附带一个 HTTP 中间件，它会拦截传入的请求，并以正确的 CORS 头进行响应。

## 安装

使用以下命令安装并配置该包：

```sh
node ace add @adonisjs/cors
```

::::disclosure{title="See steps performed by the add command"}

1. 使用检测到的包管理器安装 `@adonisjs/cors` 包。

2. 在 `adonisrc.ts` 文件中注册以下服务提供者。

    ```ts
    {
      providers: [
        // ...other providers
        () => import('@adonisjs/cors/cors_provider')
      ]
    }
    ```

3. 创建 `config/cors.ts` 文件。该文件包含 CORS 的配置设置。

4. 在 `start/kernel.ts` 文件中注册以下中间件。

    ```ts
    server.use([
      () => import('@adonisjs/cors/cors_middleware')
    ])
    ```

::::

## 配置

CORS 中间件的配置存储在 `config/cors.ts` 文件中。

```ts
import { defineConfig } from '@adonisjs/cors'

const corsConfig = defineConfig({
  enabled: true,
  origin: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})

export default corsConfig
```

<dl>

<dt>

enabled

</dt>

<dd>

在不从中间件栈移除的情况下临时开启或关闭中间件。

</dd>

<dt>

origin

</dt>

<dd>

`origin` 属性控制 [Access-Control-Allow-Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin) 头的值。

你可以将值设置为 `true` 以允许请求当前的源，或设置为 `false` 以拒绝请求当前的源。

```ts
{
  origin: true
}
```

你可以指定一个硬编码的源列表来允许一组域名。

```ts
{
  origin: ['adonisjs.com']
}
```

使用通配符表达式 `*` 来允许所有源。阅读 [MDN 文档](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin#directives) 以了解通配符表达式的工作方式。

当 `credentials` 属性设置为 `true` 时，我们会自动让通配符表达式表现得像 `boolean (true)`。

```ts
{
  origin: '*'
}
```

你可以在 HTTP 请求期间使用函数计算 `origin` 值。例如：

```ts
{
  origin: (requestOrigin, ctx) => {
    return true
  }
}
```

</dd>

<dt>

methods

</dt>

<dd>

`methods` 属性控制在预检（preflight）请求期间允许的方法。[Access-Control-Request-Method](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Request-Method) 头的值会针对允许的方法进行校验。

```sh
{
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE']
}
```

</dd>

<dt>

headers

</dt>

<dd>

`headers` 属性控制在预检（preflight）请求期间允许的请求头。[Access-Control-Request-Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Request-Headers) 头的值会针对 headers 属性进行校验。

将值设置为 `true` 将允许所有请求头。而将值设置为 `false` 将拒绝所有请求头。

```ts
{
  headers: true
}
```

你可以通过定义字符串数组来指定允许的一组请求头。

```ts
{
  headers: [
    'Content-Type',
    'Accept',
    'Cookie'
  ]
}
```

你可以在 HTTP 请求期间使用函数计算 `headers` 配置值。例如：

```ts
{
  headers: (requestHeaders, ctx) => {
    return true
  }
}
```

</dd>

<dt>

exposeHeaders

</dt>

<dd>

`exposeHeaders` 属性控制在预检（preflight）请求期间通过 [Access-Control-Expose-Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Expose-Headers) 头暴露的响应头。

```ts
{
  exposeHeaders: [
    'cache-control',
    'content-language',
    'content-type',
    'expires',
    'last-modified',
    'pragma',
  ]
}
```

</dd>

<dt>

credentials

</dt>

<dd>

`credentials` 属性控制在预检（preflight）请求期间是否设置 [Access-Control-Allow-Credentials](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Credentials) 头。

```ts
{
  credentials: true
}
```

</dd>

<dt>

maxAge

</dt>

<dd>

`maxAge` 属性控制 [Access-Control-Max-Age](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Max-Age) 响应头。该值以秒为单位。

- 将值设置为 `null` 将不会设置该头。
- 而将值设置为 `-1` 会设置该头但禁用缓存。

```ts
{
  maxAge: 90
}
```

</dd>

</dl>

## 调试 CORS 错误

调试 CORS 问题是一段充满挑战的体验。然而，除了理解 CORS 规则并调试响应头来确保所有内容就位之外，别无捷径。

以下是一些你可能想阅读以更好地理解 CORS 工作原理的文章链接。

- [How to Debug Any CORS Error](https://httptoolkit.com/blog/how-to-debug-cors-errors/)
- [Will it CORS?](https://httptoolkit.com/will-it-cors/)
- [MDN 对 CORS 的深入解释](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
