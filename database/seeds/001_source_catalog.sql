-- Seed the canonical data-source register. Re-runnable by source ID.
INSERT INTO data_sources
  (id, jurisdiction_code, name, category, official_url, access_method, refresh_cadence, limitations, integration_status)
VALUES
  ('osm-photon-address-suggestions', 'nyc', 'OpenStreetMap address data via Photon', 'address_autocomplete', 'https://github.com/komoot/photon', 'public_geocoding_api', 'Search-as-you-type; cached where supported.', '["Address suggestions only; this is not a building-condition source.", "Public Photon demo server is intended for occasional use and has no availability guarantee.", "OpenStreetMap attribution is required."]'::jsonb, 'in_progress'),
  ('nyc-hpd-open-data', 'nyc', 'NYC HPD Open Data', 'housing_records', 'https://www.nyc.gov/site/hpd/about/open-data.page', 'socrata_read_only_address_search', 'Buildings Subject to HPD Jurisdiction monthly; housing complaints and violations daily.', '["A complaint is a reported condition and is not proof that a violation was confirmed.", "An open violation does not prove that the condition remains today.", "Read-only search; live deployment verification remains outstanding."]'::jsonb, 'in_progress'),
  ('nyc-dob-open-data', 'nyc', 'NYC Department of Buildings Open Data', 'building_complaints_and_enforcement', 'https://www.nyc.gov/site/buildings/dob/dob-data.page', 'socrata_read_only_address_search', 'DOB Complaints and Safety Violations daily; older DOB Violations and ECB summonses weekdays.', '["DOB complaints are reports, not proof of a substantiated condition.", "Civil penalties, safety violations, and OATH/ECB summonses have distinct status meanings.", "ECB summonses are matched only by a verified subject-building BIN; respondent addresses are not property addresses.", "Older and newer civil-penalty datasets may overlap.", "Read-only search; live deployment verification remains outstanding."]'::jsonb, 'in_progress'),
  ('nyc-hpd-online', 'nyc', 'NYC HPD Online', 'building_profile', 'https://www.nyc.gov/site/hpd/about/hpd-online.page', 'official_lookup', 'Live public lookup; underlying record timing varies.', '["Use as a source link until an approved structured integration is established.", "Coverage is limited to records maintained by HPD."]'::jsonb, 'catalogued'),
  ('nyc-acris', 'nyc', 'NYC ACRIS', 'land_records', 'https://www.nyc.gov/site/finance/property/acris.page', 'official_lookup', 'Recorded-document system; search access and system availability are controlled by NYC DOF.', '["ACRIS does not cover Staten Island; use Richmond County Clerk records for Staten Island.", "NYC DOF restricts high-volume automated access; do not scrape or bulk-download without approved access.", "Recorded documents are evidence to review, not a substitute for a professional title search."]'::jsonb, 'catalogued'),
  ('nyc-dof-property-data', 'nyc', 'NYC Department of Finance Property Data', 'assessment_tax', 'https://www.nyc.gov/site/finance/property/property-data-and-lot-information.page', 'official_portal', 'Dataset and tax-year dependent.', '["Assessed value, market value, and tax values are different measures and must be labeled correctly.", "Tax and assessment figures must be tied to their applicable tax year."]'::jsonb, 'catalogued'),
  ('ny-dos-entity-search', 'nyc', 'New York Department of State Entity Records', 'business_entities', 'https://dos.ny.gov/corporations', 'official_lookup', 'The Department states its computerized entity inquiry is updated daily.', '["A registered agent or service-of-process address is not necessarily an owner or beneficial owner.", "Foreign entities and records outside the Department''s available filings may require additional jurisdictional research."]'::jsonb, 'catalogued'),
  ('njgin-parcels-modiv', 'new_jersey', 'NJ Geographic Information Network Parcels and MOD-IV', 'parcels_assessment', 'https://www.nj.gov/njgin/edata/parcels/', 'gis_download_and_services', 'NJGIN publishes parcel update information; refresh varies by service and release.', '["NJGIN states owner names have been redacted from hosted parcel and tax-list downloads, map services, and applications to comply with Daniel''s Law protections.", "County parcel datasets may not be edge-matched across county boundaries.", "Owner details may require county or municipal assessor records and other lawful public records."]'::jsonb, 'catalogued'),
  ('nj-property-explorer', 'new_jersey', 'NJ Property Explorer', 'parcel_lookup', 'https://www.nj.gov/njgin/edata/parcels/', 'official_gis_application', 'See NJGIN parcel update log.', '["Owner names may be redacted under Daniel''s Law.", "The application is an official lookup source, not a guarantee that all ownership fields are available."]'::jsonb, 'catalogued'),
  ('nj-business-records', 'new_jersey', 'NJ Division of Revenue Business Records', 'business_entities', 'https://www.njportal.com/DOR/businessrecords/Default.aspx', 'official_lookup', 'State business-record system; source-specific.', '["Entity filing data does not by itself establish the beneficial owner of a real-estate parcel.", "Some documents or certificates may require fees."]'::jsonb, 'catalogued'),
  ('yonkers-assessment-viewer', 'yonkers', 'Yonkers Assessment Rolls and Online Property Viewer', 'assessment_parcels', 'https://www.yonkersny.gov/204/Assessment-Rolls-Information-Online-Prop', 'official_property_viewer_and_documents', 'Assessment rolls are published by assessment year; viewer availability is continuous.', '["Assessment data is not a substitute for a recorded deed or title search.", "Values must be associated with the applicable assessment year."]'::jsonb, 'catalogued'),
  ('yonkers-building-violations', 'yonkers', 'Yonkers Building Violations Registry', 'building_enforcement', 'https://www.yonkersny.gov/225/Building-Violations-Registry', 'official_public_registry', 'The City says the registry is usually updated weekly; inspection data may take up to 21 business days to appear.', '["The City disclaims warranties regarding completeness and accuracy.", "Inspection data may be delayed by up to 21 business days."]'::jsonb, 'catalogued'),
  ('westchester-records-online', 'yonkers', 'Westchester County Records Online', 'land_records', 'https://wro.westchesterclerk.com/Login/Login.aspx', 'official_search_account_may_be_required', 'County Clerk record system; individual document recording dates apply.', '["Registration may be required for document-image access.", "Document availability, fees, and search scope are controlled by the County Clerk."]'::jsonb, 'catalogued')
ON CONFLICT (id) DO UPDATE SET
  jurisdiction_code = EXCLUDED.jurisdiction_code,
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  official_url = EXCLUDED.official_url,
  access_method = EXCLUDED.access_method,
  refresh_cadence = EXCLUDED.refresh_cadence,
  limitations = EXCLUDED.limitations,
  updated_at = now();


-- A statewide NY corporate-record source applies to both NYC and Yonkers.
INSERT INTO data_source_jurisdictions (source_id, jurisdiction_code, is_primary)
SELECT id, jurisdiction_code, true FROM data_sources
ON CONFLICT (source_id, jurisdiction_code) DO UPDATE SET is_primary = EXCLUDED.is_primary;

INSERT INTO data_source_jurisdictions (source_id, jurisdiction_code, is_primary)
VALUES ('ny-dos-entity-search', 'yonkers', false),
       ('osm-photon-address-suggestions', 'yonkers', false),
       ('osm-photon-address-suggestions', 'new_jersey', false)
ON CONFLICT (source_id, jurisdiction_code) DO UPDATE SET is_primary = EXCLUDED.is_primary;
