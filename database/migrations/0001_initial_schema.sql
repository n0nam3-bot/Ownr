-- Ownr canonical public-record schema.
-- Raw source payloads and source identifiers must remain traceable to the custodian.


CREATE TABLE IF NOT EXISTS jurisdictions (
  code text PRIMARY KEY CHECK (code IN ('nyc', 'yonkers', 'new_jersey')),
  display_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO jurisdictions (code, display_name) VALUES
  ('nyc', 'New York City'),
  ('yonkers', 'Yonkers'),
  ('new_jersey', 'New Jersey')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS data_sources (
  id text PRIMARY KEY,
  jurisdiction_code text NOT NULL REFERENCES jurisdictions(code),
  name text NOT NULL,
  category text NOT NULL,
  official_url text NOT NULL,
  access_method text NOT NULL,
  refresh_cadence text,
  limitations jsonb NOT NULL DEFAULT '[]'::jsonb,
  integration_status text NOT NULL DEFAULT 'catalogued'
    CHECK (integration_status IN ('catalogued', 'in_progress', 'connected', 'blocked')),
  last_checked_at timestamptz,
  last_successful_ingest_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS data_source_jurisdictions (
  source_id text NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
  jurisdiction_code text NOT NULL REFERENCES jurisdictions(code),
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_id, jurisdiction_code)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_data_source_one_primary_jurisdiction
  ON data_source_jurisdictions(source_id) WHERE is_primary = true;

CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_code text NOT NULL REFERENCES jurisdictions(code),
  canonical_key text NOT NULL,
  display_address text,
  normalized_address text,
  municipality text,
  county text,
  state_code char(2) NOT NULL,
  postal_code text,
  property_class text,
  building_name text,
  unit_count integer CHECK (unit_count IS NULL OR unit_count >= 0),
  latitude numeric(9,6),
  longitude numeric(9,6),
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (jurisdiction_code, canonical_key)
);

CREATE INDEX IF NOT EXISTS idx_properties_normalized_address
  ON properties (jurisdiction_code, normalized_address);
CREATE INDEX IF NOT EXISTS idx_properties_municipality_county
  ON properties (jurisdiction_code, municipality, county);

CREATE TABLE IF NOT EXISTS parcels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  parcel_system text NOT NULL,
  parcel_id text NOT NULL,
  borough_code text,
  block text,
  lot text,
  county text,
  municipality text,
  source_record_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parcel_system, parcel_id)
);
CREATE INDEX IF NOT EXISTS idx_parcels_property_id ON parcels(property_id);

CREATE TABLE IF NOT EXISTS entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN (
    'individual', 'business', 'llc', 'corporation', 'partnership', 'government', 'nonprofit', 'unknown'
  )),
  display_name text NOT NULL,
  normalized_name text NOT NULL,
  jurisdiction_code text REFERENCES jurisdictions(code),
  formation_jurisdiction text,
  external_identifier text,
  entity_status text,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_entities_normalized_name ON entities(normalized_name);
CREATE INDEX IF NOT EXISTS idx_entities_external_identifier ON entities(external_identifier);

CREATE TABLE IF NOT EXISTS entity_aliases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  alias text NOT NULL,
  normalized_alias text NOT NULL,
  source_record_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_id, normalized_alias)
);
CREATE INDEX IF NOT EXISTS idx_entity_aliases_normalized ON entity_aliases(normalized_alias);

CREATE TABLE IF NOT EXISTS source_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES data_sources(id),
  source_record_key text NOT NULL,
  record_type text NOT NULL,
  official_record_url text,
  source_published_at timestamptz,
  source_updated_at timestamptz,
  observed_at timestamptz NOT NULL DEFAULT now(),
  payload_hash text,
  normalized_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  raw_payload_location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, source_record_key)
);
CREATE INDEX IF NOT EXISTS idx_source_records_source_observed
  ON source_records(source_id, observed_at DESC);

CREATE TABLE IF NOT EXISTS property_entity_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  relationship_type text NOT NULL CHECK (relationship_type IN (
    'recorded_grantor', 'recorded_grantee', 'registered_owner', 'registration_contact',
    'managing_agent', 'tax_bill_contact', 'other_recorded_party', 'unverified_association'
  )),
  evidence_class text NOT NULL CHECK (evidence_class IN (
    'record_identifies_party', 'recorded_transaction_party', 'contact_or_agent_only', 'association_only'
  )),
  source_record_id uuid NOT NULL REFERENCES source_records(id),
  valid_from date,
  valid_to date,
  is_current boolean NOT NULL DEFAULT false,
  explanation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to >= valid_from),
  UNIQUE (property_id, entity_id, relationship_type, source_record_id)
);
CREATE INDEX IF NOT EXISTS idx_property_entity_links_entity ON property_entity_links(entity_id);
CREATE INDEX IF NOT EXISTS idx_property_entity_links_property ON property_entity_links(property_id);

CREATE TABLE IF NOT EXISTS entity_relationships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  to_entity_id uuid NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  relationship_type text NOT NULL,
  evidence_class text NOT NULL CHECK (evidence_class IN (
    'explicit_filing_relationship', 'recorded_control_relationship', 'shared_contact_only', 'possible_association'
  )),
  source_record_id uuid NOT NULL REFERENCES source_records(id),
  explanation text NOT NULL,
  valid_from date,
  valid_to date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (from_entity_id <> to_entity_id),
  CHECK (valid_to IS NULL OR valid_from IS NULL OR valid_to >= valid_from),
  UNIQUE (from_entity_id, to_entity_id, relationship_type, source_record_id)
);
CREATE INDEX IF NOT EXISTS idx_entity_relationships_from ON entity_relationships(from_entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_relationships_to ON entity_relationships(to_entity_id);

CREATE TABLE IF NOT EXISTS property_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  title text NOT NULL,
  description text,
  event_date date,
  source_record_id uuid NOT NULL REFERENCES source_records(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_property_events_property_date
  ON property_events(property_id, event_date DESC);

CREATE TABLE IF NOT EXISTS building_conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  condition_type text NOT NULL CHECK (condition_type IN (
    'complaint', 'violation', 'inspection', 'vacate_order', 'permit', 'charge', 'litigation', 'other'
  )),
  source_status text,
  normalized_status text CHECK (normalized_status IS NULL OR normalized_status IN (
    'reported', 'open', 'closed', 'resolved', 'dismissed', 'unknown'
  )),
  severity_label text,
  description text NOT NULL,
  observed_date date,
  closed_date date,
  source_record_id uuid NOT NULL REFERENCES source_records(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (closed_date IS NULL OR observed_date IS NULL OR closed_date >= observed_date)
);
CREATE INDEX IF NOT EXISTS idx_building_conditions_property
  ON building_conditions(property_id, condition_type, observed_date DESC);

CREATE TABLE IF NOT EXISTS ingestion_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES data_sources(id),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  status text NOT NULL CHECK (status IN ('running', 'succeeded', 'partial', 'failed')),
  records_seen integer NOT NULL DEFAULT 0,
  records_inserted integer NOT NULL DEFAULT 0,
  records_updated integer NOT NULL DEFAULT 0,
  records_skipped integer NOT NULL DEFAULT 0,
  error_summary text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  CHECK (completed_at IS NULL OR completed_at >= started_at)
);
CREATE INDEX IF NOT EXISTS idx_ingestion_runs_source_started
  ON ingestion_runs(source_id, started_at DESC);
