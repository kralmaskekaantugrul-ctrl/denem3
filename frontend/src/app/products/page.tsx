import { ProductCatalogPage } from "@/components/products/product-catalog-page";
import { SiteShell } from "@/components/site/site-shell";

export default function ProductsPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20">
        <ProductCatalogPage />
      </main>
    </SiteShell>
  );
}
