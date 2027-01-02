-- Load once after schema.sql in a fresh database.
BEGIN;

INSERT INTO homes (code, title)
VALUES ('ASTANA24', 'Astana 24'), ('CAMPUS25', 'Campus');

INSERT INTO members (home_id, name)
SELECT h.id, m.name
FROM (VALUES
  (1, 'ASTANA24', 'Meiirbek'),
  (2, 'ASTANA24', 'Aslan'),
  (3, 'ASTANA24', 'Beimzhan'),
  (4, 'CAMPUS25', 'Aigerim'),
  (5, 'CAMPUS25', 'Alikhan')
) AS m(position, code, name)
JOIN homes h ON h.code = m.code
ORDER BY m.position;

-- Each home starts with one session. PostgreSQL generates the tokens.
INSERT INTO sessions (member_id)
SELECT id FROM members WHERE name IN ('Meiirbek', 'Aigerim');

-- The order of the members above sets the rotation in a fresh database.
INSERT INTO chores (home_id, assignee_id, title, due_date, period, icon_key)
VALUES
  (1, 3, 'Wash the dishes', current_date,     1, 'dish'),
  (1, 1, 'Cook dinner', current_date,         1, 'cook'),
  (1, 2, 'Take out the rubbish', current_date + 1, 2, 'trash'),
  (1, 3, 'Water the plants', current_date + 1, 7, 'plant'),
  (1, 2, 'Vacuum the hall', current_date + 2, 7, 'vacuum'),
  (1, 1, 'Buy washing powder', current_date + 3, 0, 'basket'),
  (2, 4, 'Do the laundry', current_date,     7, 'wash');

INSERT INTO chore_history (home_id, assignee_id, title, completed_on, period, icon_key)
VALUES
  (1, 2, 'Wash the dishes', current_date - 1, 1, 'dish'),
  (1, 3, 'Cook dinner', current_date - 1, 1, 'cook'),
  (2, 5, 'Do the laundry', current_date - 7, 7, 'wash');

INSERT INTO items (home_id, title, claim_id)
VALUES
  (1, 'Milk', NULL),
  (1, 'Bread', 2),
  (1, 'Apples', NULL),
  (2, 'Rice', 4);

INSERT INTO expenses (home_id, payer_id, title, amount, spent_on)
VALUES
  (1, 1, 'Groceries', 9000, current_date),
  (1, 2, 'Water', 1200, current_date),
  (2, 4, 'Cleaning supplies', 2000, current_date);

-- Groceries are shared by the whole home. Water is shared by two members.
INSERT INTO expense_people (home_id, expense_id, member_id)
SELECT e.home_id, e.id, m.id
FROM expenses e
JOIN members m ON m.home_id = e.home_id
WHERE e.title IN ('Groceries', 'Cleaning supplies')
   OR (e.title = 'Water' AND m.name IN ('Meiirbek', 'Aslan'))
ORDER BY e.id, m.id;

COMMIT;
