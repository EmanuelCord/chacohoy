-- ============================================================================
-- CHACOHOY - MIGRACIÓN 002: SECCIÓN GREMIAL, MULTI-ÁMBITO Y FILTRO EDITORIAL
-- ============================================================================
DO $$
BEGIN
    -- Columnas nuevas para noticias (Gremial + multi-categoría)
    alter table public.noticias add column if not exists subcategoria_gremial text;
    alter table public.noticias add column if not exists tags text[] default '{}';
    alter table public.noticias add column if not exists categorias_extra text[] default '{}';

    -- Columnas nuevas para fuentes (múltiples links y ámbito locales/nacionales)
    alter table public.fuentes add column if not exists ambito_destino text default 'auto';
    alter table public.fuentes add column if not exists urls text[] default '{}';

    -- Insertar categoría Gremial
    insert into public.categorias (id, nombre, slug, descripcion, color, orden)
    values (
        'cat-8',
        'Gremial',
        'gremial',
        'Sindicatos, CGT, CTA, UPCP, ATE, ATECH, UTRE y paritarias en Chaco y el país',
        '#1638b5',
        4
    )
    on conflict (slug) do nothing;
END $$;
