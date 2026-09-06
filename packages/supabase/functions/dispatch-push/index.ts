import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

const TITLES: Record<string, { title: string; body: string }> = {
  application_received: {
    title: "New application",
    body: "Someone applied to an opportunity",
  },
  application_approved: {
    title: "Application approved",
    body: "You were approved for an opportunity",
  },
  application_denied: {
    title: "Application declined",
    body: "Your application was declined",
  },
  application_canceled: {
    title: "Application canceled",
    body: "A volunteer canceled their application",
  },
};

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  const { applicationId, type } = await req.json();
  if (!applicationId || !type) {
    return new Response("Missing applicationId or type", { status: 400 });
  }

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .select("id, user_id, opportunity_id, opportunity:opportunities(org_user_id, title)")
    .eq("id", applicationId)
    .single();

  if (applicationError || !application) {
    return new Response("Application not found", { status: 404 });
  }

  const orgUserId = (application.opportunity as { org_user_id?: string } | null)?.org_user_id;
  const recipientId =
    type === "application_received" || type === "application_canceled"
      ? orgUserId
      : application.user_id;

  if (!recipientId) {
    return new Response("Recipient not found", { status: 404 });
  }

  const { data: tokens } = await supabase
    .from("device_tokens")
    .select("token")
    .eq("user_id", recipientId);

  if (!tokens?.length) {
    return new Response(JSON.stringify({ sent: 0 }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const copy = TITLES[type] ?? TITLES.application_received;
  const messages = tokens.map((row) => ({
    to: row.token,
    sound: "default",
    title: copy.title,
    body: copy.body,
    data: { applicationId, type },
  }));

  await fetch(EXPO_PUSH_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(messages),
  });

  return new Response(JSON.stringify({ sent: messages.length }), {
    headers: { "Content-Type": "application/json" },
  });
});
