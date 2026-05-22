import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/notifications/email";
import { sendSms } from "@/lib/notifications/sms";
import {
  buildAnniversaryReminders,
  buildBirthdayReminders,
  buildPassportExpiryReminders,
  buildTravelPrepReminders,
  type ReminderCandidate,
} from "@/lib/reminders/engine";
import { pastorDisplayName } from "@/lib/utils";

export async function collectTodaysReminders(): Promise<ReminderCandidate[]> {
  const supabase = await createServiceClient();
  const candidates: ReminderCandidate[] = [];

  const { data: settings } = await supabase.from("reminder_settings").select("*");
  const settingsMap = new Map(
    (settings ?? []).map((s) => [s.reminder_type, s])
  );

  const { data: pastors } = await supabase
    .from("pastors")
    .select("*")
    .eq("is_active", true);

  const { data: passports } = await supabase.from("passports").select("*");
  const { data: family } = await supabase.from("family_members").select("*");
  const { data: trips } = await supabase
    .from("travel_plans")
    .select("*")
    .in("status", ["planned", "confirmed"]);

  const pastorMap = new Map((pastors ?? []).map((p) => [p.id, p]));

  const passportDays =
    settingsMap.get("passport_expiry")?.days_before ?? [90, 30, 7];
  const birthdayDays = settingsMap.get("birthday")?.days_before ?? [7, 1];
  const anniversaryDays = settingsMap.get("anniversary")?.days_before ?? [7, 1];
  const travelDays =
    settingsMap.get("travel_preparation")?.days_before ?? [14, 7];

  for (const pp of passports ?? []) {
    const pastor = pp.pastor_id ? pastorMap.get(pp.pastor_id) : null;
    let personName = "Unknown";
    if (pp.owner_type === "pastor" && pastor) {
      personName = pastorDisplayName(pastor);
    } else if (pp.family_member_id) {
      const fm = (family ?? []).find((f) => f.id === pp.family_member_id);
      if (fm) personName = `${fm.first_name} ${fm.last_name}`;
    }
    const email = pastor?.email ?? null;
    candidates.push(
      ...buildPassportExpiryReminders(pp, personName, email, passportDays)
    );
  }

  for (const p of pastors ?? []) {
    if (p.date_of_birth) {
      candidates.push(
        ...buildBirthdayReminders(
          {
            id: p.id,
            name: pastorDisplayName(p),
            date_of_birth: p.date_of_birth,
            pastor_id: p.id,
          },
          p.email,
          birthdayDays
        )
      );
    }
    if (p.wedding_anniversary) {
      candidates.push(
        ...buildAnniversaryReminders(
          {
            id: p.id,
            name: pastorDisplayName(p),
            wedding_anniversary: p.wedding_anniversary,
          },
          p.email,
          anniversaryDays
        )
      );
    }
  }

  for (const fm of family ?? []) {
    if (!fm.date_of_birth) continue;
    const pastor = pastorMap.get(fm.pastor_id);
    candidates.push(
      ...buildBirthdayReminders(
        {
          id: fm.id,
          name: `${fm.first_name} ${fm.last_name}`,
          date_of_birth: fm.date_of_birth,
          pastor_id: fm.pastor_id,
        },
        pastor?.email ?? fm.email,
        birthdayDays
      )
    );
  }

  for (const trip of trips ?? []) {
    const pastor = pastorMap.get(trip.pastor_id);
    if (!pastor) continue;
    candidates.push(
      ...buildTravelPrepReminders(
        trip,
        pastorDisplayName(pastor),
        pastor.email,
        travelDays
      )
    );
  }

  return candidates;
}

export async function dispatchReminders(): Promise<{
  processed: number;
  sent: number;
  skipped: number;
  failed: number;
}> {
  const supabase = await createServiceClient();
  const candidates = await collectTodaysReminders();
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  const today = new Date().toISOString().slice(0, 10);

  for (const c of candidates) {
    const { data: existing } = await supabase
      .from("reminder_logs")
      .select("id")
      .eq("idempotency_key", c.idempotencyKey)
      .maybeSingle();

    if (existing) {
      skipped++;
      continue;
    }

    if (!c.recipientEmail) {
      await supabase.from("reminder_logs").insert({
        reminder_type: c.reminderType,
        entity_type: c.entityType,
        entity_id: c.entityId,
        pastor_id: c.pastorId,
        subject: c.subject,
        body: c.body,
        channel: "email",
        status: "skipped",
        scheduled_for: today,
        idempotency_key: c.idempotencyKey,
        error_message: "No recipient email",
      });
      skipped++;
      continue;
    }

    const emailResult = await sendEmail({
      to: c.recipientEmail,
      subject: c.subject,
      body: c.body,
    });

    const status = emailResult.ok ? "sent" : "failed";
    if (emailResult.ok) sent++;
    else failed++;

    await supabase.from("reminder_logs").insert({
      reminder_type: c.reminderType,
      entity_type: c.entityType,
      entity_id: c.entityId,
      pastor_id: c.pastorId,
      recipient_email: c.recipientEmail,
      subject: c.subject,
      body: c.body,
      channel: "email",
      status,
      scheduled_for: today,
      sent_at: emailResult.ok ? new Date().toISOString() : null,
      idempotency_key: c.idempotencyKey,
      error_message: emailResult.error ?? null,
    });
  }

  return {
    processed: candidates.length,
    sent,
    skipped,
    failed,
  };
}
