-- Run once in the Supabase SQL editor so student and admin screens
-- receive postgres_changes for the campus tables.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['menu_items', 'food_orders', 'gate_passes', 'market_items', 'bookings']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    exception
      when duplicate_object then
        null;
    end;
  end loop;
end $$;
