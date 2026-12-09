/**
 * Database migrations, applied in order and never edited once released. To change the schema, ADD a
 * new entry at the end. Nothing here deletes data. Card 2 (Networking) adds its hq_c2_* tables as new
 * entries and can link to Card 1 tables (for example the CV Bank) by id.
 */
export type Migration = { id: string; sql: string };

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
];
