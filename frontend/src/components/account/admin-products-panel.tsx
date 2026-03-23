"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

import { deleteBackendProduct, saveBackendProduct } from "@/api/backend-panel";
import { getBackendCatalog } from "@/api/backend-catalog";
import { readFileAsDataUrl } from "@/lib/file-assets";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { ProductEditorInput } from "@/types/panel";
import type { ContentLanguage, SiteLanguage } from "@/types/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const emptyProduct: ProductEditorInput = {
  name: "",
  teaser: "",
  highlight: "",
  price: 20,
  type: "souvenir",
  material: "acrylic",
  size: "medium",
  origin: "turkiye",
  imageSrc: "/assets/media/56.jpeg",
  imageFile: "56.jpeg",
};

const copyByLanguage = {
  tr: {
    formTitle: "Urun editoru",
    listTitle: "Urunler",
    save: "Kaydet",
    cancel: "Iptal",
    edit: "Duzenle",
    remove: "Sil",
    upload: "Bilgisayardan gorsel sec",
    name: "Urun adi",
    teaser: "Kisa aciklama",
    highlight: "Urun vurgusu",
    price: "Fiyat",
    image: "Gorsel dosyasi",
  },
  en: {
    formTitle: "Product editor",
    listTitle: "Products",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    upload: "Choose image from device",
    name: "Product name",
    teaser: "Short description",
    highlight: "Highlight",
    price: "Price",
    image: "Image file",
  },
  el: {
    formTitle: "Product editor",
    listTitle: "Products",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    upload: "Choose image from device",
    name: "Product name",
    teaser: "Short description",
    highlight: "Highlight",
    price: "Price",
    image: "Image file",
  },
  es: {
    formTitle: "Editor de producto",
    listTitle: "Productos",
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    remove: "Eliminar",
    upload: "Elegir imagen del dispositivo",
    name: "Nombre del producto",
    teaser: "Descripcion corta",
    highlight: "Destacado",
    price: "Precio",
    image: "Archivo de imagen",
  },
} satisfies Record<SiteLanguage, Record<string, string>>;

export function AdminProductsPanel({
  language,
  contentLanguage,
}: {
  language: SiteLanguage;
  contentLanguage: ContentLanguage;
}) {
  const copy = copyByLanguage[language];
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const products = useBornshopAppStore((state) => state.products);
  const addOrUpdateProduct = useBornshopAppStore((state) => state.addOrUpdateProduct);
  const removeProduct = useBornshopAppStore((state) => state.removeProduct);
  const replaceCatalogData = useBornshopAppStore((state) => state.replaceCatalogData);
  const [productDraft, setProductDraft] = useState<ProductEditorInput>(emptyProduct);
  const [feedback, setFeedback] = useState("");
  const [isError, setIsError] = useState(false);

  const sortedProducts = useMemo(
    () =>
      [...products].sort((left, right) =>
        left.name[contentLanguage].localeCompare(right.name[contentLanguage]),
      ),
    [contentLanguage, products],
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card className="sea-panel border-none">
        <CardHeader>
          <CardTitle>{copy.formTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input
            value={productDraft.name}
            onChange={(event) => setProductDraft((draft) => ({ ...draft, name: event.target.value }))}
            placeholder={copy.name}
          />
          <Input
            value={productDraft.teaser}
            onChange={(event) => setProductDraft((draft) => ({ ...draft, teaser: event.target.value }))}
            placeholder={copy.teaser}
          />
          <textarea
            value={productDraft.highlight}
            onChange={(event) => setProductDraft((draft) => ({ ...draft, highlight: event.target.value }))}
            rows={4}
            placeholder={copy.highlight}
            className="min-h-28 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              type="number"
              value={productDraft.price}
              onChange={(event) =>
                setProductDraft((draft) => ({ ...draft, price: Number(event.target.value) || 0 }))
              }
              placeholder={copy.price}
            />
            <Input
              value={productDraft.imageFile}
              onChange={(event) =>
                setProductDraft((draft) => ({
                  ...draft,
                  imageFile: event.target.value,
                  imageSrc: `/assets/media/${encodeURIComponent(event.target.value)}`,
                }))
              }
              placeholder={copy.image}
            />
          </div>

          <label className="inline-flex cursor-pointer items-center rounded-full border border-white/55 bg-white/75 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100">
            {copy.upload}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setProductDraft((draft) => ({
                  ...draft,
                  imageFile: file.name,
                  imageSrc: draft.imageSrc,
                }));
                const imageSrc = await readFileAsDataUrl(file);
                setProductDraft((draft) => ({ ...draft, imageFile: file.name, imageSrc }));
                event.target.value = "";
              }}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={productDraft.type}
              onChange={(event) =>
                setProductDraft((draft) => ({ ...draft, type: event.target.value as ProductEditorInput["type"] }))
              }
              className="h-11 rounded-xl border border-input bg-white px-3 text-sm dark:bg-slate-950/60"
            >
              <option value="wedding">wedding</option>
              <option value="corporate">corporate</option>
              <option value="souvenir">souvenir</option>
              <option value="seasonal">seasonal</option>
            </select>
            <select
              value={productDraft.material}
              onChange={(event) =>
                setProductDraft((draft) => ({ ...draft, material: event.target.value as ProductEditorInput["material"] }))
              }
              className="h-11 rounded-xl border border-input bg-white px-3 text-sm dark:bg-slate-950/60"
            >
              <option value="acrylic">acrylic</option>
              <option value="wood">wood</option>
              <option value="ceramic">ceramic</option>
              <option value="mixed">mixed</option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={productDraft.size}
              onChange={(event) =>
                setProductDraft((draft) => ({ ...draft, size: event.target.value as ProductEditorInput["size"] }))
              }
              className="h-11 rounded-xl border border-input bg-white px-3 text-sm dark:bg-slate-950/60"
            >
              <option value="small">small</option>
              <option value="medium">medium</option>
              <option value="large">large</option>
            </select>
            <select
              value={productDraft.origin}
              onChange={(event) =>
                setProductDraft((draft) => ({ ...draft, origin: event.target.value as ProductEditorInput["origin"] }))
              }
              className="h-11 rounded-xl border border-input bg-white px-3 text-sm dark:bg-slate-950/60"
            >
              <option value="turkiye">turkiye</option>
              <option value="greece">greece</option>
            </select>
          </div>

          <Image
            src={productDraft.imageSrc}
            alt={productDraft.name || "Product"}
            width={960}
            height={640}
            unoptimized
            className="h-56 w-full rounded-[1.4rem] object-cover"
          />

          {feedback ? (
            <div
              className={`rounded-[1rem] border px-3 py-2 text-sm ${
                isError
                  ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {feedback}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={async () => {
                if (!currentUserId) {
                  setIsError(true);
                  setFeedback("Admin oturumu bulunamadi.");
                  return;
                }

                if (
                  !productDraft.name.trim() ||
                  !productDraft.teaser.trim() ||
                  !productDraft.highlight.trim() ||
                  !productDraft.imageFile.trim()
                ) {
                  setIsError(true);
                  setFeedback("Lutfen tum alanlari doldurun.");
                  return;
                }

                if (productDraft.price <= 0) {
                  setIsError(true);
                  setFeedback("Lutfen gecerli bir fiyat girin.");
                  return;
                }

                const saved = await saveBackendProduct(currentUserId, {
                  ...productDraft,
                  locale: contentLanguage,
                });

                if (!saved.ok) {
                  setIsError(true);
                  setFeedback(saved.error || "Urun kaydedilemedi.");
                  return;
                }

                addOrUpdateProduct(productDraft);
                const payload = await getBackendCatalog();
                if (payload) {
                  replaceCatalogData(payload);
                }

                setIsError(false);
                setFeedback(productDraft.id ? "Urun guncellendi." : "Urun eklendi.");
                setProductDraft(emptyProduct);
              }}
            >
              {copy.save}
            </Button>
            {productDraft.id ? (
              <Button type="button" variant="outline" onClick={() => setProductDraft(emptyProduct)}>
                {copy.cancel}
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card className="sea-panel border-none">
        <CardHeader>
          <CardTitle>{copy.listTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {sortedProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-[1.4rem] border border-white/55 bg-white/70 p-4 dark:border-white/10 dark:bg-slate-950/60"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={product.imageSrc}
                    alt={product.name[contentLanguage]}
                    width={96}
                    height={96}
                    unoptimized
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                  <div>
                    <strong>{product.name[contentLanguage]}</strong>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">
                      {product.price} EUR / {product.imageFile}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setProductDraft({
                        id: product.id,
                        name: product.name[contentLanguage],
                        teaser: product.teaser[contentLanguage],
                        highlight: product.highlight[contentLanguage],
                        price: product.price,
                        type: product.type,
                        material: product.material,
                        size: product.size,
                        origin: product.origin,
                        imageSrc: product.imageSrc,
                        imageFile: product.imageFile,
                      })
                    }
                  >
                    {copy.edit}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      if (!currentUserId) {
                        setIsError(true);
                        setFeedback("Admin oturumu bulunamadi.");
                        return;
                      }

                      const removed = await deleteBackendProduct(currentUserId, product.id);
                      if (!removed.ok) {
                        setIsError(true);
                        setFeedback(removed.error || "Urun silinemedi.");
                        return;
                      }

                      removeProduct(product.id);
                      const payload = await getBackendCatalog();
                      if (payload) {
                        replaceCatalogData(payload);
                      }
                    }}
                  >
                    {copy.remove}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
