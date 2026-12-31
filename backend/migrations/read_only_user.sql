-- The PostgreSQL user for the website. It can read every table and change nothing,
-- so a mistake or an attack on the website cannot damage the data.
--
-- Run this once in the f1_hub database, as the user who runs the migrations.
-- Then give the new user its own long, random password. See docs/DEPLOYMENT.md.

CREATE ROLE f1_hub_reader LOGIN;

GRANT USAGE ON SCHEMA public TO f1_hub_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO f1_hub_reader;

-- Also for the tables that later migrations create.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO f1_hub_reader;
