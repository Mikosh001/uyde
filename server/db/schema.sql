BEGIN;

CREATE TABLE homes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  code text NOT NULL,
  CONSTRAINT homes_title_required CHECK (btrim(title) <> ''),
  CONSTRAINT homes_code_required CHECK (btrim(code) <> ''),
  CONSTRAINT homes_code_unique UNIQUE (code)
);

CREATE TABLE members (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL REFERENCES homes(id) ON DELETE RESTRICT,
  name text NOT NULL,
  CONSTRAINT members_name_required CHECK (btrim(name) <> ''),
  CONSTRAINT members_home_identity UNIQUE (home_id, id)
);

CREATE TABLE sessions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  token uuid NOT NULL DEFAULT gen_random_uuid(),
  member_id integer NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  CONSTRAINT sessions_token_member UNIQUE (token, member_id)
);

-- A browser can belong to several homes but only one can be active.
CREATE UNIQUE INDEX sessions_active_token ON sessions (token) WHERE active;

CREATE TABLE items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL REFERENCES homes(id) ON DELETE RESTRICT,
  title text NOT NULL,
  claim_id integer,
  done boolean NOT NULL DEFAULT false,
  CONSTRAINT items_title_required CHECK (btrim(title) <> ''),
  CONSTRAINT items_claim_in_home
    FOREIGN KEY (home_id, claim_id)
    REFERENCES members (home_id, id)
    ON DELETE RESTRICT
);

-- Finished purchases do not prevent adding the same item again.
CREATE UNIQUE INDEX items_open_title
  ON items (home_id, lower(btrim(title) COLLATE "unicode"))
  WHERE NOT done;

CREATE TABLE chores (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL,
  title text NOT NULL,
  assignee_id integer NOT NULL,
  due_date date NOT NULL,
  period integer NOT NULL,
  icon_key text NOT NULL,
  CONSTRAINT chores_title_required CHECK (btrim(title) <> ''),
  CONSTRAINT chores_period_allowed CHECK (period IN (0, 1, 2, 7)),
  CONSTRAINT chores_assignee_in_home
    FOREIGN KEY (home_id, assignee_id)
    REFERENCES members (home_id, id)
    ON DELETE RESTRICT
);

-- Keep a snapshot of the completed turn when the original chore is deleted.
CREATE TABLE chore_history (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL,
  title text NOT NULL,
  assignee_id integer NOT NULL,
  completed_on date NOT NULL,
  period integer NOT NULL,
  icon_key text NOT NULL,
  CONSTRAINT history_assignee_in_home
    FOREIGN KEY (home_id, assignee_id)
    REFERENCES members (home_id, id)
    ON DELETE RESTRICT
);

CREATE TABLE expenses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL,
  title text NOT NULL,
  amount integer NOT NULL,
  payer_id integer NOT NULL,
  spent_on date NOT NULL,
  CONSTRAINT expenses_title_required CHECK (btrim(title) <> ''),
  CONSTRAINT expenses_positive_amount CHECK (amount > 0),
  CONSTRAINT expenses_home_identity UNIQUE (home_id, id),
  CONSTRAINT expenses_payer_in_home
    FOREIGN KEY (home_id, payer_id)
    REFERENCES members (home_id, id)
    ON DELETE RESTRICT
);

CREATE TABLE expense_people (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  home_id integer NOT NULL,
  expense_id integer NOT NULL,
  member_id integer NOT NULL,
  CONSTRAINT expense_people_once UNIQUE (expense_id, member_id),
  CONSTRAINT expense_people_receipt
    FOREIGN KEY (home_id, expense_id)
    REFERENCES expenses (home_id, id)
    ON DELETE CASCADE,
  CONSTRAINT expense_people_member
    FOREIGN KEY (home_id, member_id)
    REFERENCES members (home_id, id)
    ON DELETE RESTRICT
);

COMMIT;
