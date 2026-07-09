---
summary: 了解 AdonisJS 官方包贡献给 Edge 模板引擎的辅助函数与标签。
---

# Edge 辅助函数与标签

在本指南中，我们将了解 AdonisJS 官方包贡献给 Edge 的**辅助函数（helpers）与标签（tags）**。Edge 自带的辅助函数不在本指南的涵盖范围内，需要参考 [Edge](https://edgejs.dev/docs/helpers) 的文档。

## request

对正在进行的 [HTTP 请求](../basics/request.md) 实例的引用。仅当模板使用 `ctx.view.render` 方法渲染时，该属性才可用。

```edge
{{ request.url() }}
{{ request.input('signature') }}
```

## route/signedRoute

用于使用 [URL 构建器](../basics/routing.md#url-builder) 为路由创建 URL 的辅助函数。与 URL 构建器不同，视图辅助函数没有链式（fluent）API，而是接受以下参数。

<table>
    <tr>
        <td>位置</td>
        <td>描述</td>
    </tr>
    <tr>
        <td>第 1 个</td>
        <td>路由标识符或路由模式</td>
    </tr>
    <tr>
        <td>第 2 个</td>
        <td>路由参数，定义为数组或对象。</td>
    </tr>
    <tr>
        <td>第 3 个</td>
        <td>
          <p>包含以下属性的选项对象。</p>
          <ul>
            <li><code>qs</code>：将查询字符串参数定义为对象。</li>
            <li><code>domain</code>：在特定域下搜索路由。</li>
            <li><code>prefixUrl</code>：为输出添加 URL 前缀。</li>
            <li><code>disableRouteLookup</code>：启用/禁用路由查找。</li>
          </ul>
        </td>
    </tr>
</table>

```edge
<a href="{{ route('posts.show', [post.id]) }}">
  View post
</a>
```

```edge
<a href="{{
  signedRoute('unsubscribe', [user.id], {
    expiresIn: '3 days',
    prefixUrl: 'https://blog.adonisjs.com'    
  })
}}">
 Unsubscribe
</a>
```

## app

对 [Application 实例](../concepts/application.md) 的引用。

```edge
{{ app.getEnvironment() }}
```

## config

一个 [辅助函数](../getting_started/configuration.md#reading-config-inside-edge-templates)，用于在 Edge 模板中引用配置值。你可以使用 `config.has` 方法检查某个键的值是否存在。

```edge
@if(config.has('app.appUrl'))
  <a href="{{ config('app.appUrl') }}"> Home </a>
@else
  <a href="/"> Home </a>
@end
```

## session

[session 对象](../basics/session.md#reading-and-writing-data) 的只读副本。你不能在 Edge 模板中修改 session 数据。`session` 属性仅当模板使用 `ctx.view.render` 方法渲染时才可用。

```edge
Post views: {{ session.get(`post.${post.id}.visits`) }}
```

## flashMessages

[session 闪现消息](../basics/session.md#flash-messages) 的只读副本。`flashMessages` 属性仅当模板使用 `ctx.view.render` 方法渲染时才可用。

```edge
@if(flashMessages.has('inputErrorsBag.title'))
  <p>{{ flashMessages.get('inputErrorsBag.title') }}</p>
@end

@if(flashMessages.has('notification'))
  <div class="notification {{ flashMessages.get('notification').type }}">
    {{ flashMessages.get('notification').message }}
  </div>
@end
```

## old

`old` 方法是 `flashMessages.get` 方法的简写。

```edge
<input
  type="text"
  name="email"
  value="{{ old('name') || '' }}"
/>
```

## t

`t` 方法由 `@adonisjs/i18n` 包贡献，用于使用 [i18n 类](../digging_deeper/i18n.md#resolving-translations) 显示翻译。该方法接受翻译键标识符、消息数据以及回退消息作为参数。

```edge
<h1> {{ t('messages.greeting') }} </h1>
```

## i18n

对 I18n 类实例的引用，该类使用应用的默认语言区域（locale）进行配置。不过，[`DetectUserLocaleMiddleware`](../digging_deeper/i18n.md#detecting-user-locale-during-an-http-request) 会使用为当前 HTTP 请求语言区域创建的实例覆盖此属性。

```edge
{{ i18n.formatCurrency(200, { currency: 'USD' }) }}
```

## auth

对 [ctx.auth](../concepts/http_context.md#http-context-properties) 属性的引用，该属性由 [InitializeAuthMiddleware](https://github.com/adonisjs/auth/blob/main/src/auth/middleware/initialize_auth_middleware.ts#L14) 共享。你可以使用此属性访问已登录用户的信息。

```edge
@if(auth.isAuthenticated)
  <p> {{ auth.user.email }} </p>
@end
```

如果你要在公开页面（不受 auth 中间件保护）上显示已登录用户信息，那么你可能想先静默检查用户是否已登录。

```edge
{{-- 检查用户是否已登录 --}}
@eval(await auth.use('web').check())

@if(auth.use('web').isAuthenticated)
  <p> {{ auth.use('web').user.email }} </p>
@end
```

## asset

解析由 Vite 处理的资源 URL。详细了解 [在 Edge 模板中引用资源](../basics/vite.md#referencing-assets-inside-edge-templates)。

```edge
<img src="{{ asset('resources/images/hero.jpg') }}" />
```

## embedImage / embedImageData

`embedImage` 和 `embedImageData` 辅助函数由 [mail](../digging_deeper/mail.md#embedding-images) 包添加，仅在渲染用于发送电子邮件的模板时可用。

```edge
<img src="{{
  embedImage(app.makePath('assets/hero.jpg'))
}}" />
```

## @flashMessage

`@flashMessage` 标签为按条件读取给定键的闪现消息提供了更好的开发体验（DX）。

::::caption{for="error"}
**与其编写条件判断**
::::

```edge
@if(flashMessages.has('notification'))
  <div class="notification {{ flashMessages.get('notification').type }}">
    {{ flashMessages.get('notification').message }}
  </div>
@end
```

::::caption{for="success"}
**你不妨使用标签**
::::

```edge
@flashMessage('notification')
  <div class="notification {{ $message.type }}">
    {{ $message.message }}
  </div>
@flashMessage@end
```

## @error

`@error` 标签为读取存储在 `flashMessages` 中 `errorsBag` 键下的错误消息提供了更好的开发体验（DX）。

::::caption{for="error"}
**与其编写条件判断**
::::

```edge
@if(flashMessages.has('errorsBag.E_BAD_CSRF_TOKEN'))
  <p>{{ flashMessages.get('errorsBag.E_BAD_CSRF_TOKEN') }}</p>
@end
```

::::caption{for="success"}
**你不妨使用标签**
::::

```edge
@error('E_BAD_CSRF_TOKEN')
  <p>{{ $message }}</p>
@end
```

## @inputError

`@inputError` 标签为读取存储在 `flashMessages` 中 `inputErrorsBag` 键下的校验错误消息提供了更好的开发体验（DX）。

::::caption{for="error"}
**与其编写条件判断**
::::

```edge
@if(flashMessages.has('inputErrorsBag.title'))
  @each(message in flashMessages.get('inputErrorsBag.title'))
    <p>{{ message }}</p>
  @end
@end
```

::::caption{for="success"}
**你不妨使用标签**
::::

```edge
@inputError('title')
  @each(message in $messages)
    <p>{{ message }}</p>
  @end
@end
```

## @vite

`@vite` 标签接受一个入口点路径数组，并返回与之对应的 `script` 和 `link` 标签。你提供给 `@vite` 标签的路径必须与在 `vite.config.js` 文件中注册的路径完全匹配。

```ts
export default defineConfig({
  plugins: [
    adonisjs({
      // highlight-start
      entrypoints: ['resources/js/app.js'],
      // highlight-end
    }),
  ]
})
```

```edge
@vite(['resources/js/app.js'])
```

你可以将 script 标签的属性定义为第二个参数。例如：

```edge
@vite(['resources/js/app.js'], {
  defer: true,
})
```

## @viteReactRefresh

`@viteReactRefresh` 标签返回一个 [用于启用 React HMR 的 script 标签](https://vitejs.dev/guide/backend-integration.html#:~:text=you%27ll%20also%20need%20to%20add%20this%20before%20the%20above%20scripts)，适用于使用 [@vitejs/plugin-react](https://www.npmjs.com/package/@vitejs/plugin-react) 包的项目。

```edge
@viteReactRefresh()
```

输出 HTML：

```html
<script type="module">
  import RefreshRuntime from 'http://localhost:5173/@react-refresh'
  RefreshRuntime.injectIntoGlobalHook(window)
  window.$RefreshReg$ = () => {}
  window.$RefreshSig$ = () => (type) => type
  window.__vite_plugin_react_preamble_installed__ = true
</script>
```

## @can/@cannot

`@can` 和 `@cannot` 标签允许你在 Edge 模板中通过引用能力（ability）名称或策略（policy）名称的字符串来编写授权检查。

第一个参数是能力或策略引用，后面跟着检查所接受的参数。

相关阅读：[预注册能力（abilities）与策略（policies）](../security/authorization.md#pre-registering-abilities-and-policies)

```edge
@can('editPost', post)
  {{-- 可以编辑文章 --}}
@end

@can('PostPolicy.edit', post)
  {{-- 可以编辑文章 --}}
@end
```

```edge
@cannot('editPost', post)
  {{-- 不可以编辑文章 --}}
@end

@cannot('editPost', post)
  {{-- 不可以编辑文章 --}}
@end
```
