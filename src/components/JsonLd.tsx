/** Structured data for search engines, as one or more <script type="application/ld+json"> tags. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <>
      {(Array.isArray(data) ? data : [data]).map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          // Escape "<" so text in the data can never close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}
