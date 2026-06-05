import type { Category, Product, ProductImage } from "@prisma/client";
import { saveProduct } from "@/features/seller/actions";
import type { Locale } from "@/lib/i18n";
import { localize } from "@/lib/i18n";

type ProductFormData =
  | (Product & { images: ProductImage[] })
  | null
  | undefined;

export function ProductForm({
  locale,
  categories,
  product,
}: {
  locale: Locale;
  categories: Category[];
  product?: ProductFormData;
}) {
  return (
    <form action={saveProduct} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      {product ? <input type="hidden" name="productId" value={product.id} /> : null}
      <label className="form-label">
        Kategori / Category
        <select className="form-select" name="categoryId" defaultValue={product?.categoryId} required>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {localize(locale, category, "name")}
            </option>
          ))}
        </select>
      </label>
      <label className="form-label">
        Price IDR
        <input className="form-input" type="number" name="price" min="1000" defaultValue={product?.price ?? 100000} required />
      </label>
      <label className="form-label">
        Nama Produk (ID)
        <input className="form-input" name="nameId" defaultValue={product?.nameId} required />
      </label>
      <label className="form-label">
        Product Name (EN)
        <input className="form-input" name="nameEn" defaultValue={product?.nameEn} required />
      </label>
      <label className="form-label">
        Deskripsi (ID)
        <textarea className="form-textarea" name="descriptionId" defaultValue={product?.descriptionId} required />
      </label>
      <label className="form-label">
        Description (EN)
        <textarea className="form-textarea" name="descriptionEn" defaultValue={product?.descriptionEn} required />
      </label>
      <label className="form-label">
        Material (ID)
        <input className="form-input" name="materialId" defaultValue={product?.materialId} required />
      </label>
      <label className="form-label">
        Material (EN)
        <input className="form-input" name="materialEn" defaultValue={product?.materialEn} required />
      </label>
      <label className="form-label">
        Size
        <input className="form-input" name="size" defaultValue={product?.size} required />
      </label>
      <label className="form-label">
        Stock
        <input className="form-input" type="number" name="stock" min="0" defaultValue={product?.stock ?? 1} required />
      </label>
      <label className="form-label">
        Origin Region
        <input className="form-input" name="originRegion" defaultValue={product?.originRegion} required />
      </label>
      <label className="form-label">
        Image URL
        <input className="form-input" name="imageUrl" defaultValue={product?.images[0]?.url ?? "/assets/souvenir.png"} />
      </label>
      <label className="form-label">
        Cerita Budaya (ID)
        <textarea className="form-textarea" name="culturalStoryId" defaultValue={product?.culturalStoryId} required />
      </label>
      <label className="form-label">
        Cultural Story (EN)
        <textarea className="form-textarea" name="culturalStoryEn" defaultValue={product?.culturalStoryEn} required />
      </label>
      <button className="btn-primary md:col-span-2" type="submit">
        {locale === "id" ? "Simpan Produk" : "Save Product"}
      </button>
    </form>
  );
}
