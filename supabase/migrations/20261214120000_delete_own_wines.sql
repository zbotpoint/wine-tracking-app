-- Let a wine's creator delete it, but only once nobody has a tasting of it
-- (the tastings foreign key is ON DELETE RESTRICT as well). Its varietal
-- links cascade.
create policy "delete own unused wines" on wines
  for delete to authenticated
  using (
    created_by = auth.uid()
    and not exists (select 1 from tastings t where t.wine_id = wines.id)
  );
