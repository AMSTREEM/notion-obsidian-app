-- Idempotently carry forward legacy v2 tasks and notes while retaining the original v2 keys.
UPDATE public.workspace_state AS ws
SET
  payload = jsonb_set(
    jsonb_set(
      ws.payload,
      '{forma.v3.tasks}',
      CASE
        WHEN jsonb_array_length(COALESCE(ws.payload->'forma.v3.tasks', '[]'::jsonb)) = 0
        THEN COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'id', COALESCE(NULLIF(a.item->>'id',''), 'legacy-v2-task-' || a.ordinality::text),
            'title', btrim(a.item->>'title'),
            'area', COALESCE(NULLIF(btrim(a.item->>'area'),''), 'Mind & Knowledge'),
            'date', COALESCE(NULLIF(a.item->>'date',''), to_char(CURRENT_DATE,'YYYY-MM-DD')),
            'done', (a.item->>'done' = 'true'),
            'priority', CASE
              WHEN lower(COALESCE(a.item->>'priority', a.item->>'detail','')) LIKE '%high%' THEN 'High'
              WHEN lower(COALESCE(a.item->>'priority', a.item->>'detail','')) LIKE '%low%' THEN 'Low'
              ELSE 'Normal'
            END
          ) ORDER BY a.ordinality)
          FROM jsonb_array_elements(COALESCE(ws.payload->'forma.v2.entries','[]'::jsonb))
            WITH ORDINALITY AS a(item, ordinality)
          WHERE jsonb_typeof(a.item)='object' AND NULLIF(btrim(a.item->>'title'),'') IS NOT NULL
        ), '[]'::jsonb)
        ELSE COALESCE(ws.payload->'forma.v3.tasks','[]'::jsonb)
      END,
      true
    ),
    '{forma.v3.notes}',
    CASE
      WHEN jsonb_array_length(COALESCE(ws.payload->'forma.v3.notes', '[]'::jsonb)) = 0
      THEN COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', COALESCE(NULLIF(a.item->>'id',''), 'legacy-v2-note-' || a.ordinality::text),
          'title', COALESCE(NULLIF(btrim(a.item->>'title'),''), left(COALESCE(a.item->>'body',''),90)),
          'body', COALESCE(a.item->>'body',''),
          'space', COALESCE(NULLIF(btrim(a.item->>'tag'),''), 'Inbox'),
          'updated', COALESCE(NULLIF(a.item->>'date',''), to_char(CURRENT_DATE,'YYYY-MM-DD'))
        ) ORDER BY a.ordinality)
        FROM jsonb_array_elements(COALESCE(ws.payload->'forma.v2.notes','[]'::jsonb))
          WITH ORDINALITY AS a(item, ordinality)
        WHERE jsonb_typeof(a.item)='object'
          AND (NULLIF(btrim(a.item->>'title'),'') IS NOT NULL OR NULLIF(btrim(a.item->>'body'),'') IS NOT NULL)
      ), '[]'::jsonb)
      ELSE COALESCE(ws.payload->'forma.v3.notes','[]'::jsonb)
    END,
    true
  ),
  version = version + 1,
  updated_at = now()
WHERE
  (jsonb_array_length(COALESCE(ws.payload->'forma.v3.tasks','[]'::jsonb)) = 0
    AND jsonb_array_length(COALESCE(ws.payload->'forma.v2.entries','[]'::jsonb)) > 0)
  OR
  (jsonb_array_length(COALESCE(ws.payload->'forma.v3.notes','[]'::jsonb)) = 0
    AND jsonb_array_length(COALESCE(ws.payload->'forma.v2.notes','[]'::jsonb)) > 0);
