-- ============================================================
-- Enable UUID extension
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PAGES table
-- ============================================================
CREATE TABLE IF NOT EXISTS pages (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT,
  logo_url      TEXT,
  header_image_url TEXT,
  bg_color      TEXT NOT NULL DEFAULT '#ffffff',
  text_color    TEXT NOT NULL DEFAULT '#1a1a1a',
  font_family   TEXT NOT NULL DEFAULT 'Inter',
  seo_title     TEXT,
  seo_description TEXT,
  is_published  BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pages_user_id_idx ON pages(user_id);
CREATE INDEX IF NOT EXISTS pages_slug_idx ON pages(slug);

-- ============================================================
-- SECTIONS table
-- ============================================================
CREATE TABLE IF NOT EXISTS sections (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id       UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  title         TEXT NOT NULL DEFAULT '',
  order_index   INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sections_page_id_idx ON sections(page_id);
CREATE INDEX IF NOT EXISTS sections_order_idx ON sections(page_id, order_index);

-- ============================================================
-- MODULES table
-- ============================================================
CREATE TABLE IF NOT EXISTS modules (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_id      UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  type            TEXT NOT NULL CHECK (type IN ('cta', 'image')),
  order_index     INT NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
  scheduled_start TIMESTAMPTZ,
  scheduled_end   TIMESTAMPTZ,
  -- CTA fields
  cta_title       TEXT,
  cta_description TEXT,
  cta_icon_url    TEXT,
  cta_link        TEXT,
  cta_style       TEXT NOT NULL DEFAULT 'button' CHECK (cta_style IN ('button', 'card', 'full_width')),
  -- Image fields
  image_url       TEXT,
  image_alt       TEXT,
  image_alignment TEXT NOT NULL DEFAULT 'center' CHECK (image_alignment IN ('left', 'center', 'right')),
  image_format    TEXT NOT NULL DEFAULT 'banner' CHECK (image_format IN ('square', 'round', 'banner')),
  image_link      TEXT,
  image_text      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS modules_section_id_idx ON modules(section_id);
CREATE INDEX IF NOT EXISTS modules_order_idx ON modules(section_id, order_index);
CREATE INDEX IF NOT EXISTS modules_status_idx ON modules(status);

-- ============================================================
-- SOCIAL_LINKS table
-- ============================================================
CREATE TABLE IF NOT EXISTS social_links (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id     UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'linkedin', 'tiktok', 'twitter')),
  url         TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS social_links_page_id_idx ON social_links(page_id);

-- ============================================================
-- FOOTER_CTAS table
-- ============================================================
CREATE TABLE IF NOT EXISTS footer_ctas (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id     UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('email', 'contact', 'support', 'external')),
  label       TEXT NOT NULL,
  url         TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS footer_ctas_page_id_idx ON footer_ctas(page_id);

-- ============================================================
-- CLICK_STATS table
-- ============================================================
CREATE TABLE IF NOT EXISTS click_stats (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id     UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  module_id   UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  clicked_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address  TEXT
);

CREATE INDEX IF NOT EXISTS click_stats_page_id_idx ON click_stats(page_id);
CREATE INDEX IF NOT EXISTS click_stats_module_id_idx ON click_stats(module_id);
CREATE INDEX IF NOT EXISTS click_stats_clicked_at_idx ON click_stats(clicked_at);

-- ============================================================
-- UPDATED_AT trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pages_updated_at
  BEFORE UPDATE ON pages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_modules_updated_at
  BEFORE UPDATE ON modules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE pages        ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections     ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules      ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE footer_ctas  ENABLE ROW LEVEL SECURITY;
ALTER TABLE click_stats  ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES: pages
-- ============================================================
CREATE POLICY "Users can view their own pages"
  ON pages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own pages"
  ON pages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pages"
  ON pages FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own pages"
  ON pages FOR DELETE
  USING (auth.uid() = user_id);

-- Allow public to view published pages
CREATE POLICY "Published pages are publicly readable"
  ON pages FOR SELECT
  USING (is_published = true);

-- ============================================================
-- RLS POLICIES: sections
-- ============================================================
CREATE POLICY "Users can view sections of their pages"
  ON sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = sections.page_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert sections into their pages"
  ON sections FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = sections.page_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update sections of their pages"
  ON sections FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = sections.page_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete sections of their pages"
  ON sections FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = sections.page_id
        AND pages.user_id = auth.uid()
    )
  );

-- Allow reading sections of published pages
CREATE POLICY "Sections of published pages are publicly readable"
  ON sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = sections.page_id
        AND pages.is_published = true
    )
  );

-- ============================================================
-- RLS POLICIES: modules
-- ============================================================
CREATE POLICY "Users can view modules of their sections"
  ON modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sections
      JOIN pages ON pages.id = sections.page_id
      WHERE sections.id = modules.section_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert modules into their sections"
  ON modules FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sections
      JOIN pages ON pages.id = sections.page_id
      WHERE sections.id = modules.section_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update modules of their sections"
  ON modules FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM sections
      JOIN pages ON pages.id = sections.page_id
      WHERE sections.id = modules.section_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete modules of their sections"
  ON modules FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM sections
      JOIN pages ON pages.id = sections.page_id
      WHERE sections.id = modules.section_id
        AND pages.user_id = auth.uid()
    )
  );

-- Allow reading modules of published pages
CREATE POLICY "Modules of published pages are publicly readable"
  ON modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sections
      JOIN pages ON pages.id = sections.page_id
      WHERE sections.id = modules.section_id
        AND pages.is_published = true
    )
  );

-- ============================================================
-- RLS POLICIES: social_links
-- ============================================================
CREATE POLICY "Users can manage social_links of their pages"
  ON social_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = social_links.page_id
        AND pages.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = social_links.page_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Social links of published pages are publicly readable"
  ON social_links FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = social_links.page_id
        AND pages.is_published = true
    )
  );

-- ============================================================
-- RLS POLICIES: footer_ctas
-- ============================================================
CREATE POLICY "Users can manage footer_ctas of their pages"
  ON footer_ctas FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = footer_ctas.page_id
        AND pages.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = footer_ctas.page_id
        AND pages.user_id = auth.uid()
    )
  );

CREATE POLICY "Footer CTAs of published pages are publicly readable"
  ON footer_ctas FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = footer_ctas.page_id
        AND pages.is_published = true
    )
  );

-- ============================================================
-- RLS POLICIES: click_stats
-- ============================================================
-- Anyone can insert a click stat (public tracking)
CREATE POLICY "Anyone can insert click_stats"
  ON click_stats FOR INSERT
  WITH CHECK (true);

-- Only page owners can view their click stats
CREATE POLICY "Users can view click_stats of their pages"
  ON click_stats FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM pages
      WHERE pages.id = click_stats.page_id
        AND pages.user_id = auth.uid()
    )
  );
