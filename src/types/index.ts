// ============================================================
// Core Entity Types
// ============================================================

export interface Page {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  header_image_url: string | null;
  bg_color: string;
  text_color: string;
  font_family: string;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Section {
  id: string;
  page_id: string;
  title: string;
  order_index: number;
  created_at: string;
  modules?: Module[];
}

export type ModuleType = 'cta' | 'image';
export type ModuleStatus = 'draft' | 'active' | 'archived';
export type CtaStyle = 'button' | 'card' | 'full_width';
export type ImageAlignment = 'left' | 'center' | 'right';
export type ImageFormat = 'square' | 'round' | 'banner';

export interface Module {
  id: string;
  section_id: string;
  type: ModuleType;
  order_index: number;
  status: ModuleStatus;
  scheduled_start: string | null;
  scheduled_end: string | null;
  // CTA fields
  cta_title: string | null;
  cta_description: string | null;
  cta_icon_url: string | null;
  cta_link: string | null;
  cta_style: CtaStyle;
  // Image fields
  image_url: string | null;
  image_alt: string | null;
  image_alignment: ImageAlignment;
  image_format: ImageFormat;
  image_link: string | null;
  image_text: string | null;
  created_at: string;
  updated_at: string;
}

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'tiktok'
  | 'twitter';

export interface SocialLink {
  id: string;
  page_id: string;
  platform: SocialPlatform;
  url: string;
  order_index: number;
}

export type FooterCtaType = 'email' | 'contact' | 'support' | 'external';

export interface FooterCta {
  id: string;
  page_id: string;
  type: FooterCtaType;
  label: string;
  url: string;
  order_index: number;
}

export interface ClickStat {
  id: string;
  page_id: string;
  module_id: string;
  clicked_at: string;
  ip_address: string | null;
}

// ============================================================
// Composite / Relation Types
// ============================================================

export interface SectionWithModules extends Section {
  modules: Module[];
}

export interface PageWithRelations extends Page {
  sections: SectionWithModules[];
  social_links: SocialLink[];
  footer_ctas: FooterCta[];
}

// ============================================================
// Form / Editor Types
// ============================================================

export type PageFormData = Omit<Page, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type SectionFormData = Omit<Section, 'id' | 'page_id' | 'created_at' | 'modules'>;
export type ModuleFormData = Omit<Module, 'id' | 'section_id' | 'created_at' | 'updated_at'>;
export type SocialLinkFormData = Omit<SocialLink, 'id' | 'page_id'>;
export type FooterCtaFormData = Omit<FooterCta, 'id' | 'page_id'>;

// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

// ============================================================
// Editor State Types
// ============================================================

export type EditorPanel = 'sections' | 'page-settings' | 'analytics';
export type EditorMode = 'desktop' | 'mobile' | 'tablet';

export interface DragItem {
  id: string;
  type: 'section' | 'module';
  index: number;
}

// ============================================================
// Analytics Types
// ============================================================

export interface ModuleClickStats {
  module_id: string;
  module_title: string | null;
  click_count: number;
}

export interface PageAnalytics {
  total_clicks: number;
  clicks_by_module: ModuleClickStats[];
  clicks_over_time: { date: string; count: number }[];
}
