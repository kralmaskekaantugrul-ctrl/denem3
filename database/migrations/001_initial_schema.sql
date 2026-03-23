CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id uuid NULL REFERENCES categories (id) ON DELETE SET NULL,
    slug text NOT NULL UNIQUE,
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE category_translations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    locale varchar(5) NOT NULL,
    name varchar(140) NOT NULL,
    description text NULL,
    seo_title varchar(180) NULL,
    seo_description varchar(320) NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uq_category_translations UNIQUE (category_id, locale)
);

CREATE TABLE products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
    sku varchar(80) NOT NULL UNIQUE,
    slug text NOT NULL UNIQUE,
    price_eur numeric(12, 2) NOT NULL DEFAULT 0,
    price_try numeric(12, 2) NOT NULL DEFAULT 0,
    origin_country char(2) NOT NULL,
    material varchar(120) NULL,
    width_mm integer NULL,
    height_mm integer NULL,
    weight_grams integer NULL,
    cover_image_path text NULL,
    is_featured boolean NOT NULL DEFAULT false,
    status varchar(20) NOT NULL DEFAULT 'draft',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_products_status CHECK (status IN ('draft', 'active', 'archived')),
    CONSTRAINT ck_products_origin_country CHECK (origin_country IN ('TR', 'GR'))
);

CREATE TABLE product_translations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    locale varchar(5) NOT NULL,
    name varchar(160) NOT NULL,
    short_description varchar(320) NULL,
    description text NULL,
    seo_title varchar(180) NULL,
    seo_description varchar(320) NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uq_product_translations UNIQUE (product_id, locale)
);

CREATE TABLE product_images (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    image_path text NOT NULL,
    alt_text varchar(240) NULL,
    sort_order integer NOT NULL DEFAULT 0,
    is_cover boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inventory (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    location_code varchar(40) NOT NULL,
    stock_qty integer NOT NULL DEFAULT 0,
    reserved_qty integer NOT NULL DEFAULT 0,
    reorder_level integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uq_inventory_product_location UNIQUE (product_id, location_code),
    CONSTRAINT ck_inventory_quantities CHECK (stock_qty >= 0 AND reserved_qty >= 0 AND reorder_level >= 0)
);

CREATE TABLE customers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name varchar(80) NOT NULL,
    last_name varchar(80) NOT NULL,
    email varchar(180) NOT NULL UNIQUE,
    phone varchar(40) NULL,
    country_code varchar(5) NULL,
    city varchar(120) NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
    order_no varchar(60) NOT NULL UNIQUE,
    status varchar(20) NOT NULL DEFAULT 'pending',
    currency varchar(3) NOT NULL DEFAULT 'EUR',
    subtotal_amount numeric(12, 2) NOT NULL DEFAULT 0,
    shipping_amount numeric(12, 2) NOT NULL DEFAULT 0,
    total_amount numeric(12, 2) NOT NULL DEFAULT 0,
    customer_note text NULL,
    shipping_country char(2) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_orders_status CHECK (status IN ('pending', 'confirmed', 'paid', 'shipped', 'completed', 'cancelled'))
);

CREATE TABLE order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
    quantity integer NOT NULL,
    unit_price numeric(12, 2) NOT NULL,
    line_total numeric(12, 2) NOT NULL,
    CONSTRAINT ck_order_items_quantity CHECK (quantity > 0)
);

CREATE TABLE contact_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name varchar(120) NOT NULL,
    email varchar(180) NOT NULL,
    phone varchar(40) NULL,
    country varchar(80) NULL,
    subject varchar(160) NOT NULL,
    message text NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'new',
    source_page varchar(80) NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_contact_messages_status CHECK (status IN ('new', 'read', 'replied', 'archived'))
);

CREATE TABLE site_pages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    page_key varchar(40) NOT NULL UNIQUE,
    hero_image_path text NULL,
    is_active boolean NOT NULL DEFAULT true,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE site_page_translations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    site_page_id uuid NOT NULL REFERENCES site_pages (id) ON DELETE CASCADE,
    locale varchar(5) NOT NULL,
    title varchar(180) NOT NULL,
    body text NULL,
    seo_title varchar(180) NULL,
    seo_description varchar(320) NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uq_site_page_translations UNIQUE (site_page_id, locale)
);

CREATE TABLE social_links (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    platform varchar(40) NOT NULL,
    url text NULL,
    icon_name varchar(80) NULL,
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_categories_parent_id ON categories (parent_id);
CREATE INDEX idx_products_category_id ON products (category_id);
CREATE INDEX idx_products_status ON products (status);
CREATE INDEX idx_product_images_product_id ON product_images (product_id);
CREATE INDEX idx_inventory_product_id ON inventory (product_id);
CREATE INDEX idx_orders_customer_id ON orders (customer_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_order_items_order_id ON order_items (order_id);
CREATE INDEX idx_contact_messages_status ON contact_messages (status);
CREATE INDEX idx_social_links_active_sort ON social_links (is_active, sort_order);
