export type AppRole = "super_admin" | "admin" | "secretary" | "viewer";
export type RelationshipType =
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "dependent"
  | "other";
export type ReminderType =
  | "passport_expiry"
  | "birthday"
  | "anniversary"
  | "travel_preparation"
  | "visa_expiry"
  | "custom";
export type TravelStatus =
  | "planned"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type IdentityDocumentType =
  | "passport_copy"
  | "id_copy"
  | "birth_certificate";

export interface IdentityDocument {
  id: string;
  owner_type: "pastor" | "family_member";
  pastor_id: string;
  family_member_id: string | null;
  document_type: IdentityDocumentType;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

export interface Pastor {
  id: string;
  title: string | null;
  first_name: string;
  last_name: string;
  preferred_name: string | null;
  email: string | null;
  phone: string | null;
  date_of_birth: string | null;
  wedding_anniversary: string | null;
  ordination_date: string | null;
  district: string | null;
  position: string | null;
  photo_url: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FamilyMember {
  id: string;
  pastor_id: string;
  first_name: string;
  last_name: string;
  relationship: RelationshipType;
  date_of_birth: string | null;
  email: string | null;
  phone: string | null;
  is_dependent: boolean;
  notes: string | null;
}

export interface Passport {
  id: string;
  owner_type: "pastor" | "family_member";
  pastor_id: string | null;
  family_member_id: string | null;
  country_code: string;
  passport_number_encrypted: string;
  passport_number_last4: string | null;
  issue_date: string | null;
  expiry_date: string;
  issuing_authority: string | null;
  nationality: string | null;
  visa_type: string | null;
  visa_expiry_date: string | null;
  notes: string | null;
}

export interface TravelPlan {
  id: string;
  pastor_id: string;
  destination: string;
  purpose: string | null;
  departure_date: string;
  return_date: string | null;
  status: TravelStatus;
  needs_visa: boolean;
  accommodation_notes: string | null;
  emergency_contact: string | null;
  notes: string | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  is_active: boolean;
}

export interface UpcomingEvent {
  event_type: string;
  pastor_id: string;
  family_member_id: string | null;
  person_name: string;
  event_date: string;
}
