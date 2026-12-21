CREATE TABLE synthetic_credit_event (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenant(id) ON DELETE CASCADE,
  credits integer NOT NULL CHECK (credits BETWEEN 1 AND 100)
);

CREATE INDEX synthetic_credit_event_tenant_idx ON synthetic_credit_event (tenant_id);

CREATE TABLE synthetic_credit_balance (
  tenant_id uuid PRIMARY KEY REFERENCES tenant(id) ON DELETE CASCADE,
  credits bigint NOT NULL CHECK (credits > 0)
);
