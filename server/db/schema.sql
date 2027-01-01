-- Vibes 2.0 registration database. Safe to run more than once.

CREATE TABLE IF NOT EXISTS districts (
  id   smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

INSERT INTO districts (name) VALUES
  ('Alappuzha'), ('Ernakulam'), ('Idukki'), ('Kannur'), ('Kasaragod'), ('Kollam'), ('Kottayam'),
  ('Kozhikode'), ('Malappuram'), ('Palakkad'), ('Pathanamthitta'), ('Thiruvananthapuram'),
  ('Thrissur'), ('Wayanad'), ('Outside Kerala')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS admins (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE CHECK (email = lower(email)),
  name          text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

-- Only a hash of each session token is stored, so a leaked table cannot be used to sign in.
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  admin_id   integer NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_admin_idx ON admin_sessions (admin_id);

CREATE TABLE IF NOT EXISTS registrations (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code             text NOT NULL CONSTRAINT registrations_code_key UNIQUE,
  full_name        text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 80),
  age              smallint NOT NULL CHECK (age BETWEEN 5 AND 110),
  gender           text NOT NULL CHECK (gender IN ('Male', 'Female')),
  phone            text NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  email            text NOT NULL CHECK (char_length(email) <= 120),
  district_id      smallint NOT NULL REFERENCES districts (id),
  institution      text NOT NULL CHECK (char_length(institution) BETWEEN 1 AND 120),
  attended_program boolean NOT NULL,
  source           text NOT NULL DEFAULT 'online' CHECK (source IN ('online', 'spot')),
  status           text NOT NULL DEFAULT 'confirmed'
                   CHECK (status IN ('pending', 'confirmed', 'checked_in', 'cancelled')),
  consented_at     timestamptz NOT NULL DEFAULT now(),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- New registrations start as confirmed. This also updates databases made before that was decided;
-- registrations already saved keep the status they have.
ALTER TABLE registrations ALTER COLUMN status SET DEFAULT 'confirmed';

-- One entry per person. Friends may share a phone number, so the name counts too.
CREATE UNIQUE INDEX IF NOT EXISTS registrations_person_key ON registrations (phone, lower(full_name));
CREATE INDEX IF NOT EXISTS registrations_created_idx ON registrations (created_at DESC);
CREATE INDEX IF NOT EXISTS registrations_status_idx ON registrations (status);
CREATE INDEX IF NOT EXISTS registrations_district_idx ON registrations (district_id);

-- Every status a registration has had, when, and who changed it.
CREATE TABLE IF NOT EXISTS registration_status_history (
  id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  registration_id integer NOT NULL REFERENCES registrations (id) ON DELETE CASCADE,
  from_status     text,
  to_status       text NOT NULL,
  note            text,
  changed_by      integer REFERENCES admins (id) ON DELETE SET NULL,
  changed_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS status_history_registration_idx
  ON registration_status_history (registration_id, changed_at);
