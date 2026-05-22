import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { ReminderType } from "@/types/database";

export interface ReminderCandidate {
  reminderType: ReminderType;
  entityType: string;
  entityId: string;
  pastorId: string;
  personName: string;
  eventDate: Date;
  daysBefore: number;
  recipientEmail: string | null;
  recipientPhone: string | null;
  subject: string;
  body: string;
  idempotencyKey: string;
}

function nextOccurrence(monthDay: Date, from: Date = new Date()): Date {
  const year = from.getFullYear();
  let candidate = new Date(year, monthDay.getMonth(), monthDay.getDate());
  if (candidate < from) {
    candidate = new Date(year + 1, monthDay.getMonth(), monthDay.getDate());
  }
  return candidate;
}

export function buildPassportExpiryReminders(
  passport: {
    id: string;
    expiry_date: string;
    pastor_id: string | null;
    family_member_id: string | null;
  },
  personName: string,
  pastorEmail: string | null,
  daysBeforeList: number[]
): ReminderCandidate[] {
  const expiry = parseISO(passport.expiry_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: ReminderCandidate[] = [];

  for (const days of daysBeforeList) {
    const triggerDate = addDays(expiry, -days);
    if (differenceInCalendarDays(triggerDate, today) !== 0) continue;

    results.push({
      reminderType: "passport_expiry",
      entityType: "passport",
      entityId: passport.id,
      pastorId: passport.pastor_id ?? "",
      personName,
      eventDate: expiry,
      daysBefore: days,
      recipientEmail: pastorEmail,
      recipientPhone: null,
      subject: `Passport expiring in ${days} day(s) — ${personName}`,
      body: [
        `Passport reminder for ${personName}.`,
        `Expiry date: ${format(expiry, "MMMM d, yyyy")}.`,
        days === 0
          ? "The passport expires today. Please renew immediately."
          : `Please begin renewal — ${days} day(s) remaining.`,
        "",
        "Travel checklist: verify visa requirements, scan copies, and update church records.",
      ].join("\n"),
      idempotencyKey: `passport_expiry:${passport.id}:${days}:${format(triggerDate, "yyyy-MM-dd")}`,
    });
  }
  return results;
}

export function buildBirthdayReminders(
  person: { id: string; name: string; date_of_birth: string; pastor_id: string },
  pastorEmail: string | null,
  daysBeforeList: number[]
): ReminderCandidate[] {
  const dob = parseISO(person.date_of_birth);
  const birthday = nextOccurrence(dob);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: ReminderCandidate[] = [];

  for (const days of daysBeforeList) {
    const triggerDate = addDays(birthday, -days);
    if (differenceInCalendarDays(triggerDate, today) !== 0) continue;

    results.push({
      reminderType: "birthday",
      entityType: person.pastor_id === person.id ? "pastor" : "family_member",
      entityId: person.id,
      pastorId: person.pastor_id,
      personName: person.name,
      eventDate: birthday,
      daysBefore: days,
      recipientEmail: pastorEmail,
      recipientPhone: null,
      subject:
        days === 0
          ? `Birthday today — ${person.name}`
          : `Upcoming birthday — ${person.name} in ${days} day(s)`,
      body: [
        days === 0
          ? `Today is ${person.name}'s birthday.`
          : `${person.name}'s birthday is on ${format(birthday, "MMMM d")} (${days} day(s) away).`,
        "Consider sending greetings from church leadership.",
      ].join("\n"),
      idempotencyKey: `birthday:${person.id}:${days}:${format(birthday, "yyyy")}`,
    });
  }
  return results;
}

export function buildAnniversaryReminders(
  pastor: {
    id: string;
    name: string;
    wedding_anniversary: string;
  },
  pastorEmail: string | null,
  daysBeforeList: number[]
): ReminderCandidate[] {
  const ann = parseISO(pastor.wedding_anniversary);
  const anniversary = nextOccurrence(ann);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: ReminderCandidate[] = [];

  for (const days of daysBeforeList) {
    const triggerDate = addDays(anniversary, -days);
    if (differenceInCalendarDays(triggerDate, today) !== 0) continue;

    results.push({
      reminderType: "anniversary",
      entityType: "pastor",
      entityId: pastor.id,
      pastorId: pastor.id,
      personName: pastor.name,
      eventDate: anniversary,
      daysBefore: days,
      recipientEmail: pastorEmail,
      recipientPhone: null,
      subject: `Wedding anniversary — ${pastor.name} (${days === 0 ? "today" : `in ${days} day(s)`})`,
      body: `Wedding anniversary for ${pastor.name} on ${format(anniversary, "MMMM d, yyyy")}.`,
      idempotencyKey: `anniversary:${pastor.id}:${days}:${format(anniversary, "yyyy")}`,
    });
  }
  return results;
}

export function buildTravelPrepReminders(
  trip: {
    id: string;
    pastor_id: string;
    destination: string;
    departure_date: string;
  },
  pastorName: string,
  pastorEmail: string | null,
  daysBeforeList: number[]
): ReminderCandidate[] {
  const departure = parseISO(trip.departure_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: ReminderCandidate[] = [];

  for (const days of daysBeforeList) {
    const triggerDate = addDays(departure, -days);
    if (differenceInCalendarDays(triggerDate, today) !== 0) continue;

    results.push({
      reminderType: "travel_preparation",
      entityType: "travel_plan",
      entityId: trip.id,
      pastorId: trip.pastor_id,
      personName: pastorName,
      eventDate: departure,
      daysBefore: days,
      recipientEmail: pastorEmail,
      recipientPhone: null,
      subject: `Travel prep — ${pastorName} to ${trip.destination} in ${days} day(s)`,
      body: [
        `Travel preparation for ${pastorName}.`,
        `Destination: ${trip.destination}`,
        `Departure: ${format(departure, "MMMM d, yyyy")}`,
        "",
        "Checklist:",
        "• Valid passport (6+ months validity)",
        "• Visa / entry requirements",
        "• Travel insurance",
        "• Emergency contacts updated in CRM",
        "• Itinerary shared with church office",
      ].join("\n"),
      idempotencyKey: `travel:${trip.id}:${days}:${format(departure, "yyyy-MM-dd")}`,
    });
  }
  return results;
}

export function shouldRunToday(timezone = "UTC"): boolean {
  return true; // Cron runs daily; individual reminders match by calendar day
}
