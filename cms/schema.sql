CREATE TABLE IF NOT EXISTS inquiries(
 id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(),
 locale text NOT NULL CHECK(locale IN ('az','en')), kind text NOT NULL CHECK(kind IN ('contact','project')),
 payload jsonb NOT NULL, consent boolean NOT NULL CHECK(consent),
 status text DEFAULT 'received', delivery_status text NOT NULL DEFAULT 'queued',
 request_hash text UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS reviews(
 id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(),
 locale text NOT NULL CHECK(locale IN ('az','en')), payload jsonb NOT NULL, consent boolean NOT NULL CHECK(consent),
 rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5),
 moderation_status text NOT NULL DEFAULT 'pending' CHECK(moderation_status IN ('pending','approved','rejected')),
 delivery_status text NOT NULL DEFAULT 'queued',request_hash text UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS submission_limits(id text PRIMARY KEY, hits integer NOT NULL, expires timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS limits_expiry ON submission_limits(expires);
CREATE TABLE IF NOT EXISTS technical_documents(
 id text PRIMARY KEY, title text NOT NULL,service_id text NOT NULL,language text NOT NULL, document_type text NOT NULL,
 revision text NOT NULL,file_asset_id text NOT NULL, published_at date,approved_by text,approved_at date,
 status text NOT NULL DEFAULT 'draft',CHECK(status!='published' OR (approved_by IS NOT NULL AND approved_at IS NOT NULL AND published_at IS NOT NULL))
);
-- Keep write permissions at collection level so editors cannot touch approvals.
CREATE TABLE IF NOT EXISTS editorial_drafts (
 id text PRIMARY KEY, body jsonb NOT NULL,
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','review'))
);
CREATE TABLE IF NOT EXISTS publications (
 id text PRIMARY KEY REFERENCES editorial_drafts(id),
 approved jsonb, approved_by text, approved_at date,
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','review','approved','published')),
 CHECK(status NOT IN ('approved','published') OR (approved IS NOT NULL AND length(trim(approved_by))>0 AND approved_by IS NOT NULL AND approved_at IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS moderation (
 id uuid PRIMARY KEY REFERENCES reviews(id), reviewer text NOT NULL,
 decision text NOT NULL CHECK(decision IN ('approved','rejected'))
);
CREATE OR REPLACE FUNCTION decide_review() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 UPDATE reviews SET moderation_status=NEW.decision WHERE id=NEW.id;
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER apply_review AFTER INSERT OR UPDATE ON moderation FOR EACH ROW EXECUTE FUNCTION decide_review();
