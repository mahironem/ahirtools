-- AhirTools: configurable plans and time-limited account entitlements.
-- Pricing metadata only; no payment collection or automatic activation.
BEGIN;

CREATE TABLE public.uyelik_paketleri (
    code text PRIMARY KEY,
    name text NOT NULL,
    currency text NOT NULL DEFAULT 'USD'
        CHECK (currency ~ '^[A-Z]{3}$'),
    planned_price_cents integer NOT NULL
        CHECK (planned_price_cents >= 0),
    promotion_price_cents integer
        CHECK (promotion_price_cents >= 0
            AND promotion_price_cents <= planned_price_cents),
    personal_pro boolean NOT NULL DEFAULT false,
    group_limit integer NOT NULL DEFAULT 0 CHECK (group_limit >= 0),
    member_limit integer NOT NULL DEFAULT 0 CHECK (member_limit >= 0),
    delegated_planner_limit integer NOT NULL DEFAULT 0
        CHECK (delegated_planner_limit >= 0),
    CHECK (delegated_planner_limit <= member_limit)
);

INSERT INTO public.uyelik_paketleri (
    code, name, currency, planned_price_cents,
    promotion_price_cents, personal_pro,
    group_limit, member_limit, delegated_planner_limit
) VALUES
    ('free', 'Ücretsiz', 'USD', 0, 0, false, 0, 0, 0),
    ('pro', 'Pro', 'USD', 299, 0, true, 0, 0, 0),
    ('team_pro', 'Ekip Ruhu Pro', 'USD', 499, 0, true, 1, 60, 3);

CREATE TABLE public.kullanici_paketleri (
    user_id uuid PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_code text NOT NULL
        REFERENCES public.uyelik_paketleri(code) ON DELETE RESTRICT,
    source text NOT NULL
        CHECK (source IN ('test', 'promotion', 'manual')),
    starts_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    CHECK (expires_at > starts_at)
);

ALTER TABLE public.uyelik_paketleri ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kullanici_paketleri ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.uyelik_paketleri,
    public.kullanici_paketleri
    FROM PUBLIC, anon, authenticated;

-- One current account grant at most. Future entitlement functions must
-- check starts_at <= now() < expires_at, fall back to free, and separately
-- verify group roles, group-scoped delegated seats and group capacity.
-- Promotion price is presentation metadata, not a grant. No automatic
-- renewal, billing, payment integration, group rights or assignments yet.

COMMIT;
