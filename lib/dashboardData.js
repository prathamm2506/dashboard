const TABLES = ["customers", "vendors", "products", "orders", "leads"];

export async function readDashboardData(client, ownerId) {
  const results = await Promise.all(
    TABLES.map((table) =>
      client.from(table).select("id,data").eq("owner_id", ownerId),
    ),
  );
  const error = results.find((result) => result.error)?.error;
  if (error) throw error;

  const data = Object.fromEntries(
    TABLES.map((table, index) => [
      table,
      results[index].data.map((row) => ({ ...row.data, id: row.id })),
    ]),
  );
  data.orders = { out: [], in: [] };
  results[TABLES.indexOf("orders")].data.forEach((row) => {
    const order = { ...row.data, id: row.id.slice(row.id.indexOf(":") + 1) };
    (order.mode === "in" ? data.orders.in : data.orders.out).push(order);
  });
  return data;
}

export async function writeDashboardRecord(client, ownerId, table, record, id) {
  const { mode, id: recordKey, ...data } = record;
  const recordId = id || recordKey || crypto.randomUUID();
  const rowId = table === "orders" ? `${mode}:${recordId}` : recordId;
  const { error } = await client.from(table).upsert(
    { owner_id: ownerId, id: rowId, data: { ...data, ...(mode ? { mode } : {}) } },
    { onConflict: "owner_id,id" },
  );
  if (error) throw error;
  record.id = recordId;
  return rowId;
}

export async function loadOrSeedDashboard(client, ownerId, seed) {
  const marker = await client
    .from("dashboard_meta")
    .select("id")
    .eq("owner_id", ownerId)
    .eq("id", "sample-data-v1")
    .maybeSingle();
  if (marker.error) throw marker.error;

  if (!marker.data) {
    const seedGroups = [
      ["customers", seed.customers],
      ["vendors", seed.vendors],
      ["products", seed.products],
      ["leads", seed.leads],
      ["orders", seed.orders.out.map((row) => ({ ...row, mode: "out" })).concat(
        seed.orders.in.map((row) => ({ ...row, mode: "in" })),
      )],
    ];
    for (const [table, records] of seedGroups) {
      for (const [index, record] of records.entries()) {
        if (!record.id) record.id = `seed-${index + 1}`;
        await writeDashboardRecord(client, ownerId, table, record);
      }
    }
    const { error } = await client.from("dashboard_meta").upsert({
      owner_id: ownerId,
      id: "sample-data-v1",
      data: { initialized_at: new Date().toISOString() },
    }, { onConflict: "owner_id,id" });
    if (error) throw error;
  }

  return readDashboardData(client, ownerId);
}

export async function deleteDashboardRecord(client, ownerId, table, id) {
  const { error } = await client
    .from(table)
    .delete()
    .eq("owner_id", ownerId)
    .eq("id", id);
  if (error) throw error;
}
