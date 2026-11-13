import { Page } from "@playwright/test";
import { supabaseUrl, users } from "./env";
import {
  AREAS,
  createE2EStore,
  E2EStore,
  ORG_ID,
  SKILLS,
  VOLUNTEER_ID,
} from "./store";

export type StubRole = "volunteer" | "organization" | "new";

export type { E2EStore };
export { createE2EStore, ORG_ID, VOLUNTEER_ID };

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS",
};

type Row = Record<string, unknown>;

const toBase64Url = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

const fakeJwt = (userId: string, email: string) => {
  const now = Math.floor(Date.now() / 1000);
  return [
    toBase64Url({ alg: "HS256", typ: "JWT" }),
    toBase64Url({
      aud: "authenticated",
      exp: now + 3600,
      iat: now,
      sub: userId,
      email,
      role: "authenticated",
    }),
    "e2e",
  ].join(".");
};

export const createSession = (role: StubRole) => {
  const userId = role === "volunteer" ? VOLUNTEER_ID : role === "organization" ? ORG_ID : crypto.randomUUID();
  const email =
    role === "volunteer"
      ? users.volunteer.email
      : role === "organization"
        ? users.organization.email
        : `e2e.${Date.now()}@example.com`;
  const now = Math.floor(Date.now() / 1000);
  const accessToken = fakeJwt(userId, email);

  return {
    access_token: accessToken,
    refresh_token: "e2e-refresh",
    expires_in: 3600,
    expires_at: now + 3600,
    token_type: "bearer",
    user: {
      id: userId,
      email,
      aud: "authenticated",
      role: "authenticated",
      user_metadata: { full_name: role === "organization" ? "Igreja Esperança" : "Maria Silva" },
      app_metadata: { provider: "email", providers: ["email"] },
    },
  };
};

const wantsSingle = (headers: Record<string, string>) =>
  (headers.accept || headers.Accept || "").includes("vnd.pgrst.object");

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => ({
  status,
  contentType: "application/json",
  headers: { ...corsHeaders, ...extra },
  body: JSON.stringify(body),
});

const missingRow = () =>
  json(
    {
      code: "PGRST116",
      details: "The result contains 0 rows",
      hint: null,
      message: "JSON object requested, multiple (or no) rows returned",
    },
    406
  );

const duplicateRow = () =>
  json(
    {
      code: "23505",
      details: "duplicate key value violates unique constraint",
      hint: null,
      message: "duplicate key value violates unique constraint",
    },
    409
  );

const parseFilters = (searchParams: URLSearchParams) => {
  const filters: { column: string; op: string; value: string }[] = [];
  for (const [key, raw] of searchParams.entries()) {
    if (["select", "order", "limit", "offset"].includes(key)) continue;
    if (key === "or") continue;
    const dot = raw.indexOf(".");
    if (dot === -1) continue;
    filters.push({ column: key, op: raw.slice(0, dot), value: raw.slice(dot + 1) });
  }
  return filters;
};

const cellMatches = (cell: unknown, op: string, value: string) => {
  if (op === "eq") return String(cell) === value;
  if (op === "neq") return String(cell) !== value;
  if (op === "is") {
    if (value === "null") return cell == null;
    if (value === "true") return cell === true;
    if (value === "false") return cell === false;
  }
  if (op === "in") {
    const list = value
      .replace(/^\(/, "")
      .replace(/\)$/, "")
      .split(",")
      .map((item) => item.replace(/^"|"$/g, "").trim());
    return list.includes(String(cell));
  }
  return true;
};

const matchesFilters = (
  row: Row,
  filters: { column: string; op: string; value: string }[],
  store?: E2EStore
) =>
  filters.every(({ column, op, value }) => {
    if (column.includes(".")) {
      const [relation, relCol] = column.split(".");
      if (relation === "applications" && store) {
        return store.applications.some(
          (application) =>
            application.opportunity_id === row.id && cellMatches(application[relCol], op, value)
        );
      }
      return true;
    }
    return cellMatches(row[column], op, value);
  });

const parseBody = (request: { postData: () => string | null; postDataJSON: () => unknown }) => {
  const raw = request.postData();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return request.postDataJSON() ?? {};
  }
};

const attachOrg = (store: E2EStore, opportunity: Row) => {
  const org =
    store.profilesOrganizations.find((profile) => profile.user_id === opportunity.org_user_id) ||
    store.profilesOrganizations[0] ||
    null;
  return {
    ...opportunity,
    profiles_organizations: org
      ? { photo_url: org.photo_url, org_name: org.org_name, user_id: org.user_id }
      : null,
    applications: store.applications.filter((row) => row.opportunity_id === opportunity.id),
    distance: opportunity.distance ?? 1.2,
  };
};

const enrichApplication = (store: E2EStore, application: Row) => {
  const opportunity = store.opportunities.find((row) => row.id === application.opportunity_id);
  const volunteer = store.profilesVolunteers.find((row) => row.user_id === application.user_id);
  const org = opportunity
    ? store.profilesOrganizations.find((row) => row.user_id === opportunity.org_user_id)
    : null;
  const latest = store.messages
    .filter((row) => row.application_id === application.id)
    .sort((a, b) => String(b.sent_at).localeCompare(String(a.sent_at)));

  return {
    ...application,
    profiles_volunteers: volunteer
      ? { photo_url: volunteer.photo_url, full_name: volunteer.full_name, user_id: volunteer.user_id }
      : null,
    opportunity: opportunity
      ? {
          ...attachOrg(store, opportunity),
          title: opportunity.title,
          org_user_id: opportunity.org_user_id,
          profiles_organizations: org
            ? { photo_url: org.photo_url, org_name: org.org_name, user_id: org.user_id }
            : null,
        }
      : null,
    messages: latest.slice(0, 1).map((row) => ({ content: row.content })),
  };
};

const enrichNotification = (store: E2EStore, notification: Row) => {
  const opportunity = store.opportunities.find((row) => row.id === notification.opportunity_id);
  return {
    ...notification,
    opportunity: opportunity ? { title: opportunity.title } : null,
  };
};

const tableRows = (store: E2EStore, table: string): Row[] | null => {
  switch (table) {
    case "profiles_volunteers":
      return store.profilesVolunteers;
    case "profiles_organizations":
      return store.profilesOrganizations;
    case "volunteer_skills_mapping":
      return store.skillMappings;
    case "organization_areas_mapping":
      return store.areaMappings;
    case "users":
      return store.users;
    case "opportunities":
    case "opportunity_view":
      return store.opportunities;
    case "applications":
      return store.applications;
    case "messages":
      return store.messages;
    case "reviews":
      return store.reviews;
    case "notifications":
      return store.notifications;
    case "favorites":
      return store.favorites;
    default:
      return null;
  }
};

const mapGetRows = (store: E2EStore, table: string, rows: Row[]) => {
  if (table === "opportunities" || table === "opportunity_view") {
    return rows.map((row) => attachOrg(store, row));
  }
  if (table === "applications") {
    return rows.map((row) => enrichApplication(store, row));
  }
  if (table === "notifications") {
    return rows.map((row) => enrichNotification(store, row));
  }
  return rows;
};

export const installApiStub = async (
  page: Page,
  role: StubRole,
  options: { store?: E2EStore } = {}
) => {
  const store = options.store ?? createE2EStore();
  let session = createSession(role);

  await page.route("**/maps.googleapis.com/**", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    const url = route.request().url();
    if (url.includes("/place/autocomplete/")) {
      await route.fulfill(
        json({
          status: "OK",
          predictions: [{ description: "São Paulo, Brazil", place_id: "e2e-sao-paulo" }],
        })
      );
      return;
    }

    if (url.includes("/place/details/") || url.includes("/geocode/")) {
      await route.fulfill(
        json({
          status: "OK",
          result: {
            geometry: { location: { lat: -23.5505, lng: -46.6333 } },
            address_components: [
              { long_name: "São Paulo", types: ["locality"] },
              { long_name: "São Paulo", types: ["administrative_area_level_1"] },
              { short_name: "BR", types: ["country"] },
            ],
          },
          results: [
            {
              geometry: { location: { lat: -23.5505, lng: -46.6333 } },
              address_components: [
                { long_name: "São Paulo", types: ["locality"] },
                { short_name: "BR", types: ["country"] },
              ],
            },
          ],
        })
      );
      return;
    }

    await route.fulfill(json({ status: "OK", predictions: [], results: [] }));
  });

  if (!supabaseUrl) return session;

  const host = new URL(supabaseUrl).host;
  try {
    await page.unroute(`**/${host}/**`);
  } catch {
    /* first install */
  }

  await page.route(`**/${host}/**`, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    const url = new URL(request.url());
    const headers = request.headers();
    const method = request.method();
    const pathname = url.pathname;

    if (pathname.includes("/realtime/")) {
      await route.fulfill({ status: 400, headers: corsHeaders, body: "" });
      return;
    }

    if (pathname.includes("/storage/v1/")) {
      await route.fulfill(
        json({
          Key: pathname.split("/").pop() || "e2e.jpg",
          Id: crypto.randomUUID(),
        })
      );
      return;
    }

    if (pathname.includes("/auth/v1/user")) {
      const authorization = headers.authorization || headers.Authorization || "";
      if (!authorization.toLowerCase().startsWith("bearer ")) {
        await route.fulfill(json({ message: "No session" }, 401));
        return;
      }
      await route.fulfill(json({ ...session.user }));
      return;
    }

    if (pathname.includes("/auth/v1/verify")) {
      const body = parseBody(request) as { token?: string; email?: string };
      if (body.token !== "000000") {
        await route.fulfill(
          json({ error: "invalid", error_description: "Token has expired or is invalid" }, 400)
        );
        return;
      }

      const email = body.email || "";
      const nextRole: StubRole =
        email === users.volunteer.email
          ? "volunteer"
          : email === users.organization.email
            ? "organization"
            : "new";
      session = createSession(nextRole);
      if (nextRole === "new") {
        session.user.email = email || session.user.email;
      }
      await route.fulfill(json(session));
      return;
    }

    if (pathname.includes("/auth/v1/signup")) {
      const body = parseBody(request) as { email?: string };
      session = createSession("new");
      if (body.email) session.user.email = body.email;
      await route.fulfill(json(session));
      return;
    }

    if (pathname.includes("/auth/v1/")) {
      await route.fulfill(json({}));
      return;
    }

    const rpc = pathname.match(/\/rest\/v1\/rpc\/([^/]+)/)?.[1];
    if (rpc === "verify_user_with_code") {
      const payload = parseBody(request) as { p_verification_code?: string; p_user_id?: string };
      if (payload.p_verification_code === "000000") {
        const profile = store.profilesOrganizations.find((row) => row.user_id === payload.p_user_id);
        if (profile) profile.is_verified = true;
        await route.fulfill(json("SUCCESS"));
        return;
      }
      await route.fulfill(json("INVALID"));
      return;
    }
    if (rpc === "explore_opportunities") {
      const payload = parseBody(request) as {
        p_requirements?: Array<number | string>;
        p_max_distance?: number | null;
        p_sort_mode?: "proximity" | "recent" | "urgent";
      };
      const required = (payload.p_requirements || []).map(Number).filter((id) => !Number.isNaN(id));
      const maxDistance =
        payload.p_max_distance === null || payload.p_max_distance === undefined
          ? null
          : Number(payload.p_max_distance);
      const today = new Date();
      const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      const rows = store.opportunities
        .filter((row) => {
          if (!required.length) return true;
          const needs = ((row.requirements as Array<number | string>) || []).map(Number);
          return required.some((id) => needs.includes(id));
        })
        .filter((row) => {
          if (maxDistance === null || Number.isNaN(maxDistance)) return true;
          const distance = Number(row.distance ?? 1.2);
          return distance <= maxDistance;
        })
        .filter((row) => {
          // Mirror SQL: hide after the calendar day following end_date
          if (!row.end_date) return true;
          const end = new Date(
            String(row.end_date).includes("T")
              ? String(row.end_date)
              : `${row.end_date}T00:00:00`
          );
          if (Number.isNaN(end.getTime())) return true;
          const endDay = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
          return endDay >= todayDay;
        })
        .map((row) => attachOrg(store, row));

      if (payload.p_sort_mode === "recent") {
        rows.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
      } else if (payload.p_sort_mode === "urgent") {
        rows.sort((a, b) => String(a.start_date || "").localeCompare(String(b.start_date || "")));
      }

      await route.fulfill(json(rows));
      return;
    }
    if (rpc) {
      await route.fulfill(json([]));
      return;
    }

    const table = pathname.match(/\/rest\/v1\/([^/]+)/)?.[1];
    if (!table) {
      await route.fulfill(json({}));
      return;
    }

    const body = parseBody(request);
    const rows = (Array.isArray(body) ? body : [body]) as Row[];
    const single = wantsSingle(headers);
    const filters = parseFilters(url.searchParams);

    if (table === "volunteer_skills") {
      await route.fulfill(json(SKILLS));
      return;
    }

    if (table === "organization_areas") {
      await route.fulfill(json(AREAS));
      return;
    }

    const collection = tableRows(store, table);
    if (!collection) {
      if (method === "HEAD") {
        await route.fulfill({
          status: 200,
          headers: { ...corsHeaders, "content-range": "*/0" },
          body: "",
        });
        return;
      }
      if (method === "POST" || method === "PATCH" || method === "PUT") {
        await route.fulfill(json(single ? rows[0] || {} : rows, method === "POST" ? 201 : 200));
        return;
      }
      await route.fulfill(single ? missingRow() : json([]));
      return;
    }

    const filtered = collection.filter((row) => matchesFilters(row, filters, store));

    if (method === "HEAD") {
      await route.fulfill({
        status: 200,
        headers: { ...corsHeaders, "content-range": `*/${filtered.length}` },
        body: "",
      });
      return;
    }

    if (method === "GET") {
      const mapped = mapGetRows(store, table, filtered);
      if (single) {
        await route.fulfill(mapped[0] ? json(mapped[0]) : missingRow());
        return;
      }
      await route.fulfill(json(mapped));
      return;
    }

    if (method === "DELETE") {
      for (let index = collection.length - 1; index >= 0; index -= 1) {
        if (matchesFilters(collection[index], filters, store)) {
          collection.splice(index, 1);
        }
      }
      await route.fulfill(json([]));
      return;
    }

    if (method === "PATCH") {
      const patch = rows[0] || {};
      const updated = filtered.map((row) => Object.assign(row, patch, { updated_at: new Date().toISOString() }));
      const mapped = mapGetRows(store, table, updated);
      await route.fulfill(json(single ? mapped[0] || patch : mapped));
      return;
    }

    if (method === "POST") {
      if (table === "users") {
        const created = rows.map((row) => {
          const existing = collection.find((item) => item.id === row.id);
          if (existing) {
            Object.assign(existing, row);
            return existing;
          }
          const next = { ...row, id: row.id || crypto.randomUUID() };
          collection.push(next);
          return next;
        });
        await route.fulfill(json(single ? created[0] : created, 201));
        return;
      }

      if (table === "applications") {
        const incoming = rows[0] || {};
        if (!incoming.status) incoming.status = "pending";
        const exists = collection.some(
          (row) => row.user_id === incoming.user_id && row.opportunity_id === incoming.opportunity_id
        );
        if (exists) {
          await route.fulfill(duplicateRow());
          return;
        }
      }

      if (table === "reviews") {
        const incoming = rows[0] || {};
        const existing = collection.find(
          (row) => row.application_id === incoming.application_id && row.reviewer_id === incoming.reviewer_id
        );
        if (existing) {
          Object.assign(existing, incoming, { updated_at: new Date().toISOString() });
          await route.fulfill(json(existing));
          return;
        }
      }

      if (table === "volunteer_skills_mapping") {
        collection.length = 0;
        rows.forEach((row) => collection.push(row));
        await route.fulfill(json(rows, 201));
        return;
      }

      const created = rows.map((row) => ({
        id: row.id || crypto.randomUUID(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        sent_at: row.sent_at || new Date().toISOString(),
        ...row,
      }));
      created.forEach((row) => collection.push(row));
      const mapped = mapGetRows(store, table, created);
      await route.fulfill(json(single ? mapped[0] : mapped, 201));
      return;
    }

    await route.fulfill(single ? missingRow() : json([]));
  });

  return session;
};
