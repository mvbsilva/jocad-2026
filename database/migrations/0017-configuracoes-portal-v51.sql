BEGIN;
CREATE TABLE IF NOT EXISTS public.portal_settings (
 id integer PRIMARY KEY CHECK (id = 1),
 mode text NOT NULL DEFAULT 'closing' CHECK (mode IN ('event','closing')),
 show_podium boolean NOT NULL DEFAULT true,
 show_finals boolean NOT NULL DEFAULT true,
 show_schedule boolean NOT NULL DEFAULT true,
 message text NOT NULL DEFAULT 'Celebrando nossas conquistas!' CHECK (char_length(btrim(message)) BETWEEN 1 AND 160)
);
INSERT INTO public.portal_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.portal_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.portal_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.portal_settings TO anon, authenticated;
GRANT UPDATE (mode,show_podium,show_finals,show_schedule,message) ON public.portal_settings TO authenticated;
DROP POLICY IF EXISTS portal_settings_read ON public.portal_settings;
CREATE POLICY portal_settings_read ON public.portal_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS portal_settings_admin_update ON public.portal_settings;
CREATE POLICY portal_settings_admin_update ON public.portal_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
COMMIT;
