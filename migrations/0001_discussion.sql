CREATE TABLE reactions (
  note TEXT NOT NULL,
  reader TEXT NOT NULL,
  counts TEXT NOT NULL,
  PRIMARY KEY (note, reader)
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  note TEXT NOT NULL,
  parent INTEGER REFERENCES comments(id) ON DELETE CASCADE,
  depth INTEGER NOT NULL CHECK (depth BETWEEN 1 AND 3),
  nickname TEXT NOT NULL,
  body TEXT NOT NULL,
  created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX comments_by_note ON comments(note, id);
