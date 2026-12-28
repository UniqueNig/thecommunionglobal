// next/link, when the Worker draws a page: a plain link, the same HTML Next makes.
export default function Link({ children, prefetch, replace, scroll, ...rest }) {
  return <a {...rest}>{children}</a>;
}
