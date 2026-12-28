import { isValidElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Link } from 'react-router-dom'
import { rewriteAssetPaths } from '../lib/markdown'

interface MarkdownProps {
  content: string
  className?: string
}

function flattenText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(flattenText).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return flattenText(node.props.children)
  return ''
}

export function Markdown({ content, className }: MarkdownProps) {
  const prepared = rewriteAssetPaths(content ?? '', import.meta.env.BASE_URL)

  return (
    <div className={className ? `prose ${className}` : 'prose'}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          a: ({ href, children }) => {
            if (!href) return <span>{children}</span>
            if (href.startsWith('#/')) {
              return <Link to={href.slice(1)}>{children}</Link>
            }
            if (href.startsWith('#')) {
              return <a href={href}>{children}</a>
            }
            const external = href.startsWith('http')
            return (
              <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                {children}
              </a>
            )
          },
          img: ({ src, alt }) => (
            <figure className="prose-figure">
              <img src={src} alt={alt ?? ''} loading="lazy" />
              {alt ? <figcaption>{alt}</figcaption> : null}
            </figure>
          ),
          blockquote: ({ children }) => {
            const text = flattenText(children)
            const traveler = /Time Traveler/i.test(text)
            const tradition = /Family tradition/i.test(text)
            const kind = traveler ? 'note-traveler' : tradition ? 'note-tradition' : 'note-quote'
            return <blockquote className={kind}>{children}</blockquote>
          },
        }}
      >
        {prepared}
      </ReactMarkdown>
    </div>
  )
}
