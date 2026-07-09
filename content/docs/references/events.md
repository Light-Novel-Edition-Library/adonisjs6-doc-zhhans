---
summary: 了解 AdonisJS 框架核心与官方包派发的事件。
---

# 事件参考

在本指南中，我们查看框架核心和官方包派发的事件列表。请查看 [emitter](../digging_deeper/emitter.md) 文档以了解更多关于其用法的信息。

## http\:request_completed

[`http:request_completed`](https://github.com/adonisjs/http-server/blob/main/src/types/server.ts#L65) 事件在一个 HTTP 请求完成后被派发。该事件包含一个 [HttpContext](../concepts/http_context.md) 实例以及请求耗时。`duration` 值是 `process.hrtime` 方法的输出。

```ts
import emitter from '@adonisjs/core/services/emitter'
import string from '@adonisjs/core/helpers/string'

emitter.on('http:request_completed', (event) => {
  const method = event.ctx.request.method()
  const url = event.ctx.request.url(true)
  const duration = event.duration

  console.log(`${method} ${url}: ${string.prettyHrTime(duration)}`)
})
```

## http\:server_ready

一旦 AdonisJS HTTP 服务器准备就绪可以接受传入请求，就会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('http:server_ready', (event) => {
  console.log(event.host)
  console.log(event.port)

  /**
   * 启动应用并启动
   * HTTP 服务器所花费的时间。
   */
  console.log(event.duration)
})
```

## container_binding\:resolved

当 IoC 容器解析一个绑定或构造一个类实例后，会派发该事件。`event.binding` 属性将是一个字符串（绑定名称）或一个类构造函数，`event.value` 属性是解析得到的值。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('container_binding:resolved', (event) => {
  console.log(event.binding)
  console.log(event.value)
})
```

## session\:initiated

当在一次 HTTP 请求期间初始化 session 存储时，[@adonisjs/session](https://github.com/adonisjs/session) 包会派发该事件。`event.session` 属性是 [Session 类](https://github.com/adonisjs/session/blob/main/src/session.ts) 的一个实例。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session:initiated', (event) => {
  console.log(`Initiated store for ${event.session.sessionId}`)
})
```

## session\:committed

当在一次 HTTP 请求期间将会话数据写入 session 存储时，[@adonisjs/session](https://github.com/adonisjs/session) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session:committed', (event) => {
  console.log(`Persisted data for ${event.session.sessionId}`)
})
```

## session\:migrated

当使用 `session.regenerate()` 方法生成新的会话 ID 时，[@adonisjs/session](https://github.com/adonisjs/session) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session:migrated', (event) => {
  console.log(`Migrating data to ${event.toSessionId}`)
  console.log(`Destroying session ${event.fromSessionId}`)
})
```

## i18n\:missing\:translation

当特定键和语言区域（locale）的翻译缺失时，[@adonisjs/i18n](https://github.com/adonisjs/i18n) 包会派发该事件。你可以监听此事件来查找给定语言区域缺失的翻译。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('i18n:missing:translation', function (event) {
  console.log(event.identifier)
  console.log(event.hasFallback)
  console.log(event.locale)
})
```

## mail\:sending

[@adonisjs/mail](https://github.com/adonisjs/mail) 包在发送电子邮件之前派发该事件。对于 `mail.sendLater` 方法调用，当邮件队列处理该任务时会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('mail:sending', (event) => {
  console.log(event.mailerName)
  console.log(event.message)
  console.log(event.views)
})
```

## mail\:sent

在发送电子邮件之后，[@adonisjs/mail](https://github.com/adonisjs/mail) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('mail:sent', (event) => {
  console.log(event.response)

  console.log(event.mailerName)
  console.log(event.message)
  console.log(event.views)
})
```

## mail\:queueing

[@adonisjs/mail](https://github.com/adonisjs/mail) 包在将任务加入发送电子邮件的队列之前派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('mail:queueing', (event) => {
  console.log(event.mailerName)
  console.log(event.message)
  console.log(event.views)
})
```

## mail\:queued

在电子邮件入队之后，[@adonisjs/mail](https://github.com/adonisjs/mail) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('mail:queued', (event) => {
  console.log(event.mailerName)
  console.log(event.message)
  console.log(event.views)
})
```

## queued\:mail\:error

当 [@adonisjs/mail](https://github.com/adonisjs/mail) 包的 [MemoryQueue](https://github.com/adonisjs/mail/blob/main/src/messengers/memory_queue.ts) 实现无法发送使用 `mail.sendLater` 方法入队的电子邮件时，会派发该事件。

如果你使用的是自定义队列实现，则必须捕获任务错误并派发此事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('queued:mail:error', (event) => {
  console.log(event.error)
  console.log(event.mailerName)
})
```

## session_auth\:login_attempted

当直接或在 session guard 内部调用 `auth.login` 方法时，[@adonisjs/auth](https://github.com/adonisjs/auth) 包的 [SessionGuard](https://github.com/adonisjs/auth/blob/main/src/guards/session/guard.ts) 实现会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:login_attempted', (event) => {
  console.log(event.guardName)
  console.log(event.user)
})
```

## session_auth\:login_succeeded

在用户成功登录后，[@adonisjs/auth](https://github.com/adonisjs/auth) 包的 [SessionGuard](https://github.com/adonisjs/auth/blob/main/src/guards/session/guard.ts) 实现会派发该事件。

你可以使用此事件来追踪与给定用户关联的会话。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:login_succeeded', (event) => {
  console.log(event.guardName)
  console.log(event.sessionId)
  console.log(event.user)
  console.log(event.rememberMeToken) // （如果创建了的话）
})
```

## session_auth\:authentication_attempted

当尝试对请求 session 进行校验并检查已登录用户时，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:authentication_attempted', (event) => {
  console.log(event.guardName)
  console.log(event.sessionId)
})
```

## session_auth\:authentication_succeeded

在请求 session 已通过校验且用户已登录后，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。你可以使用 `event.user` 属性访问已登录用户。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:authentication_succeeded', (event) => {
  console.log(event.guardName)
  console.log(event.sessionId)

  console.log(event.user)
  console.log(event.rememberMeToken) // 如果使用了 token 进行认证
})
```

## session_auth\:authentication_failed

当认证检查失败且用户在当前 HTTP 请求期间未登录时，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:authentication_failed', (event) => {
  console.log(event.guardName)
  console.log(event.sessionId)

  console.log(event.error)
})
```

## session_auth\:logged_out

在用户登出之后，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('session_auth:logged_out', (event) => {
  console.log(event.guardName)
  console.log(event.sessionId)

  /**
   * 如果在最初就没有用户登录的请求期间
   * 调用了 logout，则 user 的值将为 null。
   */
  console.log(event.user)
})
```

## access_tokens_auth\:authentication_attempted

当尝试在一次 HTTP 请求期间校验访问令牌时，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('access_tokens_auth:authentication_attempted', (event) => {
  console.log(event.guardName)
})
```

## access_tokens_auth\:authentication_succeeded

在访问令牌已被验证之后，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。你可以使用 `event.user` 属性访问已认证的用户。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('access_tokens_auth:authentication_succeeded', (event) => {
  console.log(event.guardName)
  console.log(event.user)
  console.log(event.token)
})
```

## access_tokens_auth\:authentication_failed

当认证检查失败时，[@adonisjs/auth](https://github.com/adonisjs/auth) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('access_tokens_auth:authentication_failed', (event) => {
  console.log(event.guardName)
  console.log(event.error)
})
```

## authorization\:finished

在授权检查执行完毕后，[@adonisjs/bouncer](https://github.com/adonisjs/bouncer) 包会派发该事件。事件负载包含了最终的响应，你可以检查它来了解检查的状态。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('authorization:finished', (event) => {
  console.log(event.user)
  console.log(event.response)
  console.log(event.parameters)
  console.log(event.action) 
})
```

## cache\:cleared

在使用 `cache.clear` 方法清空缓存后，[@adonisjs/cache](https://github.com/adonisjs/cache) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('cache:cleared', (event) => {
  console.log(event.store)
})
```

## cache\:deleted

在使用 `cache.delete` 方法删除某个缓存键之后，[@adonisjs/cache](https://github.com/adonisjs/cache) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('cache:deleted', (event) => {
  console.log(event.key)
})
```

## cache\:hit

当在缓存存储中找到某个缓存键时，[@adonisjs/cache](https://github.com/adonisjs/cache) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('cache:hit', (event) => {
  console.log(event.key)
  console.log(event.value)
})
```

## cache\:miss

当在缓存存储中未找到某个缓存键时，[@adonisjs/cache](https://github.com/adonisjs/cache) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('cache:miss', (event) => {
  console.log(event.key)
})
```

## cache\:written

在将某个缓存键写入缓存存储之后，[@adonisjs/cache](https://github.com/adonisjs/cache) 包会派发该事件。

```ts
import emitter from '@adonisjs/core/services/emitter'

emitter.on('cache:written', (event) => {
  console.log(event.key)
  console.log(event.value)
})
```
