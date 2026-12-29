/** Icon —— 渲染 @mdi/js 的 SVG 路径（Material Design Icons，MIT）。 */
type Props = {
  path: string
  className?: string
  title?: string
}

export function Icon({ path, className, title }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d={path} fill="currentColor" />
    </svg>
  )
}
