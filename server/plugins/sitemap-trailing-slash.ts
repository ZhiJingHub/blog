import { withPageTrailingSlash } from '~~/shared/utils/url'

/**
 * 让 sitemap 中的页面地址统一带尾斜杠。
 * site-config 的 fixSlashes 会把以 .js 等文件扩展名结尾的路径（如 /tags/Node.js）当成文件而跳过，
 * 这里在 sitemap 生成时统一补全，保证与站点最终 URL（/tags/Node.js/）一致。
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('sitemap:resolved', ({ urls }) => {
    for (const url of urls) {
      if (typeof url.loc === 'string' && url.loc) {
        url.loc = withPageTrailingSlash(url.loc)
      }
    }
  })
})
