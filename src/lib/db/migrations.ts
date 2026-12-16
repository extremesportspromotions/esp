/**
 * Database migrations, applied in order and never edited once released. To change the schema, ADD a
 * new entry at the end. Nothing here deletes data. Card 2 (Networking) adds its hq_c2_* tables as new
 * entries and can link to Card 1 tables (for example the CV Bank) by id.
 */
export type Migration = {
  id: string;
  sql: string;
  /**
   * A held migration is NOT run by the automatic runner unless this environment variable is "1".
   * Used for changes that need Matthew's OK before they touch the shared database. Until it is applied, the code
   * that reads the new columns checks for them first and carries on without them.
   */
  holdUnlessEnv?: string;
};

export const MIGRATIONS: Migration[] = [
  {
    id: "0001_hq_core",
    sql: `
CREATE TABLE IF NOT EXISTS hq_sessions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sid_hash         text NOT NULL UNIQUE,          -- SHA-256 of the random session id in the cookie
  created_at       timestamptz NOT NULL DEFAULT now(),
  last_seen_at     timestamptz NOT NULL DEFAULT now(),
  expires_at       timestamptz NOT NULL,
  revoked_at       timestamptz,                   -- set on log out: the cookie no longer works
  ip_hash          text NOT NULL,
  user_agent_short text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS hq_sessions_expires_idx ON hq_sessions (expires_at);

CREATE TABLE IF NOT EXISTS hq_login_attempts (
  id       bigserial PRIMARY KEY,
  at       timestamptz NOT NULL DEFAULT now(),
  ip_hash  text NOT NULL,
  success  boolean NOT NULL
);
CREATE INDEX IF NOT EXISTS hq_login_attempts_ip_at_idx ON hq_login_attempts (ip_hash, at DESC);
CREATE INDEX IF NOT EXISTS hq_login_attempts_at_idx ON hq_login_attempts (at DESC);

-- Append-only. Never holds passphrases, tokens, contact details or email text.
CREATE TABLE IF NOT EXISTS hq_action_log (
  id           bigserial PRIMARY KEY,
  at           timestamptz NOT NULL DEFAULT now(),
  action       text NOT NULL,
  card         text NOT NULL DEFAULT 'core',     -- 'core', 'c1', later 'c2', ...
  entity_type  text,
  entity_id    text,
  detail       text,
  ip_hash      text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS hq_action_log_at_idx ON hq_action_log (at DESC);
`,
  },
  {
    id: "0002_c1_bookings",
    sql: `
CREATE TABLE IF NOT EXISTS hq_c1_bookings (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref               uuid NOT NULL UNIQUE,             -- made by the enquiry form; also sent to Stripe
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  last_contact_at   timestamptz NOT NULL DEFAULT now(),
  source            text NOT NULL CHECK (source IN ('directory','enquiry_form','manual','stripe_only')),
  kind              text NOT NULL CHECK (kind IN ('individual','group','corporate')),
  customer_name     text NOT NULL,
  customer_email    text NOT NULL DEFAULT '',
  customer_phone    text NOT NULL DEFAULT '',
  sport_id          text NOT NULL DEFAULT '',
  sport_label       text NOT NULL DEFAULT '',
  fee_key           text NOT NULL DEFAULT '',
  fee_label         text NOT NULL DEFAULT '',
  fee_pence         integer,
  group_size        integer,
  organisation      text NOT NULL DEFAULT '',
  booker_type       text NOT NULL DEFAULT '',
  days              text NOT NULL DEFAULT '',
  preferred_dates   text NOT NULL DEFAULT '',
  location_text     text NOT NULL DEFAULT '',
  travel            text NOT NULL DEFAULT '',
  level             text NOT NULL DEFAULT '',
  notes             text NOT NULL DEFAULT '',
  age_band          text NOT NULL DEFAULT '',
  under_18          boolean NOT NULL DEFAULT false,
  guardian_name     text NOT NULL DEFAULT '',
  guardian_phone    text NOT NULL DEFAULT '',
  guardian_email    text NOT NULL DEFAULT '',
  payment_status    text NOT NULL CHECK (payment_status IN ('pending','paid','quoted','awaiting_link','refunded')),
  paid_at           timestamptz,
  status            text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','matched','complete')),
  status_changed_at timestamptz NOT NULL DEFAULT now(),
  first_viewed_at   timestamptz,                      -- null = unactioned (gold bar and badge)
  raw_enquiry       jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_test           boolean NOT NULL DEFAULT false,   -- fake data on previews and local only
  retain_until      timestamptz NOT NULL DEFAULT (now() + interval '12 months'),
  anonymised_at     timestamptz
);
CREATE INDEX IF NOT EXISTS hq_c1_bookings_created_idx ON hq_c1_bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS hq_c1_bookings_retain_idx ON hq_c1_bookings (retain_until);

-- Stripe Checkout sessions, saved by /api/checkout against the form's ref. Kept apart from bookings so
-- the order in which the two requests arrive does not matter.
CREATE TABLE IF NOT EXISTS hq_c1_booking_payments (
  stripe_session_id text PRIMARY KEY,
  ref               uuid NOT NULL,
  fee_key           text NOT NULL,
  amount_pence      integer NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  checked_at        timestamptz,
  stripe_status     text,                              -- 'paid', 'unpaid', 'no_payment_required', 'expired'
  paid_at           timestamptz
);
CREATE INDEX IF NOT EXISTS hq_c1_booking_payments_ref_idx ON hq_c1_booking_payments (ref);

-- Append-only private notes.
CREATE TABLE IF NOT EXISTS hq_c1_booking_notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid NOT NULL REFERENCES hq_c1_bookings (id),
  at          timestamptz NOT NULL DEFAULT now(),
  text        text NOT NULL
);
CREATE INDEX IF NOT EXISTS hq_c1_booking_notes_booking_idx ON hq_c1_booking_notes (booking_id, at DESC);
`,
  },
  {
    id: "0003_c1_cvbank",
    sql: `
-- Card 1, Section 2: CV Bank. Starts empty: no import from clubs.json or anywhere else.
CREATE TABLE IF NOT EXISTS hq_c1_cvs (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  kind               text NOT NULL CHECK (kind IN ('club','coach')),
  name               text NOT NULL,
  contact_person     text NOT NULL DEFAULT '',
  sport_ids          text[] NOT NULL DEFAULT '{}',
  town               text NOT NULL DEFAULT '',
  region             text NOT NULL DEFAULT '',
  postcode           text NOT NULL DEFAULT '',
  lat                double precision,
  lng                double precision,
  email              text NOT NULL DEFAULT '',
  phone              text NOT NULL DEFAULT '',
  website            text NOT NULL DEFAULT '',
  qualifications     text NOT NULL DEFAULT '',
  insurance_status   text NOT NULL DEFAULT 'unknown' CHECK (insurance_status IN ('unknown','confirmed','expired')),
  insurance_expiry   date,
  group_capacity     integer CHECK (group_capacity IS NULL OR group_capacity BETWEEN 1 AND 500),
  price_note         text NOT NULL DEFAULT '',
  teaching_style     text NOT NULL DEFAULT '',
  suits_notes        text NOT NULL DEFAULT '',
  tags               text[] NOT NULL DEFAULT '{}'
                     CHECK (tags <@ ARRAY['preferred','verified','available','do_not_use']::text[]),
  vetting            text NOT NULL DEFAULT 'vetted_cv' CHECK (vetting IN ('vetted_cv','unvetted_lead')),
  source             text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','scout_import','application_form')),
  source_ref         text UNIQUE,
  agreed_to_matching boolean,
  last_contact_at    timestamptz NOT NULL DEFAULT now(),
  last_used_at       timestamptz,
  times_used         integer NOT NULL DEFAULT 0,
  cv_file_path       text,                               -- private Blob pathname, never a public link
  cv_file_type       text,
  cv_file_size       integer,
  review_by          timestamptz NOT NULL DEFAULT (now() + interval '24 months'),
  is_test            boolean NOT NULL DEFAULT false      -- fake data on previews and local only
);
CREATE INDEX IF NOT EXISTS hq_c1_cvs_review_idx ON hq_c1_cvs (review_by);
CREATE INDEX IF NOT EXISTS hq_c1_cvs_sports_idx ON hq_c1_cvs USING gin (sport_ids);
CREATE INDEX IF NOT EXISTS hq_c1_cvs_tags_idx ON hq_c1_cvs USING gin (tags);

-- Append-only private notes. Deleting an entry (Matthew's own button press) removes its notes too.
CREATE TABLE IF NOT EXISTS hq_c1_cv_notes (
  id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id  uuid NOT NULL REFERENCES hq_c1_cvs (id) ON DELETE CASCADE,
  at     timestamptz NOT NULL DEFAULT now(),
  text   text NOT NULL
);
CREATE INDEX IF NOT EXISTS hq_c1_cv_notes_cv_idx ON hq_c1_cv_notes (cv_id, at DESC);
`,
  },
  {
    id: "0004_c1_organiser",
    sql: `
-- Card 1, Section 3: Organiser. A match links one booking to the clubs and coaches on its shortlist and,
-- once chosen, to one of them. Deleting a booking (only ever after Matthew's OK) removes its matches too.
-- No email text is stored: templates are rebuilt from the saved form each time.
CREATE TABLE IF NOT EXISTS hq_c1_matches (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id         uuid NOT NULL REFERENCES hq_c1_bookings (id) ON DELETE CASCADE,
  cv_id              uuid REFERENCES hq_c1_cvs (id) ON DELETE SET NULL,   -- the chosen club or coach
  status             text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','matched','complete','cancelled')),
  form               jsonb NOT NULL DEFAULT '{}'::jsonb,                    -- saved progress (customer snapshot, dates, needs)
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  intro_generated_at timestamptz,
  matched_at         timestamptz,
  completed_at       timestamptz,
  cancelled_at       timestamptz,
  completion_note    text NOT NULL DEFAULT '',
  is_test            boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS hq_c1_matches_booking_idx ON hq_c1_matches (booking_id);
CREATE INDEX IF NOT EXISTS hq_c1_matches_status_idx ON hq_c1_matches (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS hq_c1_matches_matched_idx ON hq_c1_matches (matched_at DESC);
-- At most one open (draft or matched) match per booking. Finished or cancelled ones stay as history.
CREATE UNIQUE INDEX IF NOT EXISTS hq_c1_matches_one_open_idx ON hq_c1_matches (booking_id) WHERE status IN ('draft','matched');

-- The shortlist: one or more clubs or coaches being considered for a match, with their reply.
CREATE TABLE IF NOT EXISTS hq_c1_match_shortlist (
  match_id  uuid NOT NULL REFERENCES hq_c1_matches (id) ON DELETE CASCADE,
  cv_id     uuid NOT NULL REFERENCES hq_c1_cvs (id) ON DELETE CASCADE,
  added_at  timestamptz NOT NULL DEFAULT now(),
  reply     text NOT NULL DEFAULT 'shortlisted' CHECK (reply IN ('shortlisted','asked','yes','no')),
  PRIMARY KEY (match_id, cv_id)
);
CREATE INDEX IF NOT EXISTS hq_c1_match_shortlist_cv_idx ON hq_c1_match_shortlist (cv_id);
`,
  },
  {
    id: "0006_c1_cv_detail",
    sql: `
-- Card 1, Stage 5B: coach-side detail on the CV Bank. ADDITIVE ONLY: 14 new nullable columns, no default,
-- no backfill, nothing dropped or changed. NULL means "not collected yet". Safe to run more than once.
ALTER TABLE hq_c1_cvs
  ADD COLUMN IF NOT EXISTS levels_coached       text[],
  ADD COLUMN IF NOT EXISTS age_min              smallint,
  ADD COLUMN IF NOT EXISTS age_max              smallint,
  ADD COLUMN IF NOT EXISTS accepts_under_18     text,
  ADD COLUMN IF NOT EXISTS travel_radius_miles  integer,
  ADD COLUMN IF NOT EXISTS availability_months  smallint[],
  ADD COLUMN IF NOT EXISTS availability_days    text[],
  ADD COLUMN IF NOT EXISTS availability_note    text,
  ADD COLUMN IF NOT EXISTS price_from_pence     integer,
  ADD COLUMN IF NOT EXISTS price_to_pence       integer,
  ADD COLUMN IF NOT EXISTS price_unit           text,
  ADD COLUMN IF NOT EXISTS governing_body       text,
  ADD COLUMN IF NOT EXISTS accommodates_access  text,
  ADD COLUMN IF NOT EXISTS access_notes         text;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'hq_c1_cvs_detail_check') THEN
    ALTER TABLE hq_c1_cvs ADD CONSTRAINT hq_c1_cvs_detail_check CHECK (
      (levels_coached IS NULL OR levels_coached <@ ARRAY['beginner','intermediate','advanced']::text[])
      AND (age_min IS NULL OR age_min BETWEEN 0 AND 120)
      AND (age_max IS NULL OR age_max BETWEEN 0 AND 120)
      AND (age_min IS NULL OR age_max IS NULL OR age_min <= age_max)
      AND (accepts_under_18 IS NULL OR accepts_under_18 IN ('yes','no','unknown'))
      AND (travel_radius_miles IS NULL OR travel_radius_miles BETWEEN 0 AND 1000)
      AND (availability_months IS NULL OR availability_months <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]::smallint[])
      AND (availability_days IS NULL OR availability_days <@ ARRAY['mon','tue','wed','thu','fri','sat','sun']::text[])
      AND (price_from_pence IS NULL OR price_from_pence >= 0)
      AND (price_to_pence IS NULL OR price_to_pence >= 0)
      AND (price_from_pence IS NULL OR price_to_pence IS NULL OR price_from_pence <= price_to_pence)
      AND (price_unit IS NULL OR price_unit IN ('person','group'))
      AND (accommodates_access IS NULL OR accommodates_access IN ('yes','no','unknown'))
    );
  END IF;
END $$;
`,
  },
  {
    id: "0005_c1_enquiry_detail",
    holdUnlessEnv: "HQ_APPLY_0005",
    sql: `
-- Card 1, Stage 5D: the extra enquiry answers on a booking. ADDITIVE ONLY: 16 new nullable columns, no default,
-- no backfill, nothing dropped or changed. NULL means "not asked or not answered". Safe to run more than once.
ALTER TABLE hq_c1_bookings
  ADD COLUMN IF NOT EXISTS experience                       text,
  ADD COLUMN IF NOT EXISTS goal                             text,
  ADD COLUMN IF NOT EXISTS age_years                        smallint,
  ADD COLUMN IF NOT EXISTS group_has_under18                boolean,
  ADD COLUMN IF NOT EXISTS postcode                         text,
  ADD COLUMN IF NOT EXISTS dates_from                       date,
  ADD COLUMN IF NOT EXISTS dates_to                         date,
  ADD COLUMN IF NOT EXISTS dates_flexible                   boolean,
  ADD COLUMN IF NOT EXISTS budget                           text,
  ADD COLUMN IF NOT EXISTS call_time                        text,
  ADD COLUMN IF NOT EXISTS guardian_consent                 boolean,
  ADD COLUMN IF NOT EXISTS risk_acknowledged                boolean,
  ADD COLUMN IF NOT EXISTS medical_requirements_text        text,
  ADD COLUMN IF NOT EXISTS medical_requirements_consent     boolean,
  ADD COLUMN IF NOT EXISTS medical_requirements_consent_at  timestamptz,
  ADD COLUMN IF NOT EXISTS medical_requirements_cleared_at  timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'hq_c1_bookings_enquiry_detail_check') THEN
    ALTER TABLE hq_c1_bookings ADD CONSTRAINT hq_c1_bookings_enquiry_detail_check CHECK (
      (experience IS NULL OR experience IN ('never','few','regularly'))
      AND (age_years IS NULL OR age_years BETWEEN 0 AND 120)
      AND (budget IS NULL OR budget IN ('up-to-50','50-100','100-200','200-400','over-400','not-sure'))
      AND (call_time IS NULL OR call_time IN ('morning','afternoon','evening','any'))
      AND (dates_from IS NULL OR dates_to IS NULL OR dates_from <= dates_to)
      AND (goal IS NULL OR char_length(goal) <= 300)
      AND (medical_requirements_text IS NULL OR char_length(medical_requirements_text) <= 1000)
      AND (medical_requirements_text IS NULL OR medical_requirements_consent IS TRUE)
    );
  END IF;
END $$;
`,
  },
];
