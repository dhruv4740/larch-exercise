function strip(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(strip);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.toLowerCase().includes("email"))
        .map(([key, v]) => [key, strip(v)]),
    );
  }
  return value;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  console.log("[track]", JSON.stringify(strip(body)));
  return new Response(null, { status: 204 });
}
