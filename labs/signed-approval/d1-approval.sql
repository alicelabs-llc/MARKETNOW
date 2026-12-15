CREATE TABLE IF NOT EXISTS mn_approval_v1 (
 id TEXT PRIMARY KEY, digest TEXT NOT NULL, expires INTEGER NOT NULL,
 state TEXT NOT NULL CHECK (state IN ('HOLD','APPROVED','REFUSED','USED')),
 reviewer_tag TEXT, changed_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mn_approval_audit_v1 (
 seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, digest TEXT NOT NULL,
 at_ms INTEGER NOT NULL, state TEXT NOT NULL, reviewer_tag TEXT
);
CREATE TRIGGER IF NOT EXISTS mn_approval_v1_on_open
AFTER INSERT ON mn_approval_v1
BEGIN
 INSERT INTO mn_approval_audit_v1 (id,digest,at_ms,state,reviewer_tag)
 VALUES (new.id,new.digest,new.changed_at,new.state,new.reviewer_tag);
END;
CREATE TRIGGER IF NOT EXISTS mn_approval_v1_on_change
AFTER UPDATE OF state ON mn_approval_v1
WHEN new.state <> old.state
BEGIN
 INSERT INTO mn_approval_audit_v1 (id,digest,at_ms,state,reviewer_tag)
 VALUES (new.id,new.digest,new.changed_at,new.state,new.reviewer_tag);
END;
