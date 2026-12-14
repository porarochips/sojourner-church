export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/submit" && request.method === "POST") {
      try {
        const body = await request.json();
        const allowed = ["volunteer", "signin", "giving"];
        const category = allowed.includes(body.category) ? body.category : "signin";
        const fullName = String(body.full_name || "").trim();

        if (!fullName) {
          return Response.json({ error: "Name is required" }, { status: 400 });
        }

        await env.DB.prepare(
          `INSERT INTO submissions (category, full_name, email, phone, amount, payment_ref, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            category,
            fullName,
            body.email || null,
            body.phone || null,
            body.amount || null,
            body.payment_ref || null,
            body.notes || null
          )
          .run();

        return Response.json({ ok: true }, { status: 201 });
      } catch {
        return Response.json({ error: "Could not save entry" }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
