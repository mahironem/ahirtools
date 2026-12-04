-- AhirTools: independent group foundation. Test project only.
-- No client access or existing business-table changes in this migration.
BEGIN;

CREATE TABLE public.gruplar (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    world_id uuid NOT NULL
        REFERENCES public.game_worlds(id) ON DELETE RESTRICT,
    owner_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE RESTRICT,
    name text NOT NULL
        CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 80),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Names are not unique. Owner identity and membership, not the game alliance
-- or displayed name, will determine access.
CREATE INDEX gruplar_world_idx ON public.gruplar(world_id);
CREATE INDEX gruplar_owner_idx ON public.gruplar(owner_id);

CREATE TABLE public.grup_uyeleri (
    group_id uuid NOT NULL
        REFERENCES public.gruplar(id) ON DELETE CASCADE,
    user_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'member'
        CHECK (role IN ('member', 'manager')),
    can_plan boolean NOT NULL DEFAULT false,
    joined_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (group_id, user_id)
);

CREATE INDEX grup_uyeleri_user_idx ON public.grup_uyeleri(user_id);

-- The founder must also be a member (counts toward capacity).
-- Creation of group and founder membership must occur in one transaction.
-- Owner status is derived from gruplar.owner_id, not a second role label.
ALTER TABLE public.gruplar
    ADD CONSTRAINT gruplar_owner_membership_fk
    FOREIGN KEY (id, owner_id)
    REFERENCES public.grup_uyeleri(group_id, user_id)
    DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.gruplar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grup_uyeleri ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.gruplar, public.grup_uyeleri
    FROM PUBLIC, anon, authenticated;

-- No client policies/grants yet. can_plan is a role permission only;
-- the future entitlement check is a separate requirement.
-- Capacity, delegated seats, invitations and subscriptions are not
-- enforced by this foundation alone.

COMMIT;
