INSERT INTO public.ranks(name,color,weight,permissions,system_key)
SELECT 'Developer','cyan',66,ARRAY['tickets','punishments','applications','staff'],'developer'
WHERE NOT EXISTS (SELECT 1 FROM public.ranks WHERE system_key='developer');
INSERT INTO public.ranks(name,color,weight,permissions,system_key)
SELECT 'T-Manager','pink',63,ARRAY['tickets','punishments','applications','staff'],'t-manager'
WHERE NOT EXISTS (SELECT 1 FROM public.ranks WHERE system_key='t-manager');

CREATE TABLE public.site_colors (
  key text PRIMARY KEY,
  color text NOT NULL
);
GRANT SELECT ON public.site_colors TO anon, authenticated;
GRANT ALL ON public.site_colors TO service_role;
ALTER TABLE public.site_colors ENABLE ROW LEVEL SECURITY;
CREATE POLICY site_colors_read ON public.site_colors FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.site_colors(key,color) VALUES ('boxpvp','pink'),('earth','violet');

CREATE FUNCTION public.set_site_color(target_key text, new_color text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_perm(auth.uid(), '*') THEN RAISE EXCEPTION 'Doar Founder poate schimba culorile'; END IF;
  IF new_color NOT IN ('violet','gold','pink','cyan','red','blue','green','mint') THEN RAISE EXCEPTION 'Culoare invalidă'; END IF;
  UPDATE site_colors SET color = new_color WHERE key = target_key;
  IF NOT FOUND THEN RAISE EXCEPTION 'Secțiune necunoscută'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.set_site_color(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_site_color(text, text) TO authenticated;