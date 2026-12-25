import ReactMarkdown from "react-markdown";
function safe(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && /^https:\/\//i.test(url)
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}
export function Markdown({ body }: { body: string }) {
  return (
    <article>
      <ReactMarkdown
        skipHtml
        disallowedElements={["img"]}
        urlTransform={safe}
        components={{
          a: ({ href, children }) =>
            href ? (
              <a href={href} rel="noreferrer">
                {children}
              </a>
            ) : (
              <>{children}</>
            ),
        }}
      >
        {body}
      </ReactMarkdown>
    </article>
  );
}
