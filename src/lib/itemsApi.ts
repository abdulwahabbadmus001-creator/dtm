import type {
  AutoSpecs,
  BusinessCategory,
  ProductOrService,
  VehicleBrand,
} from '../data/businessData';
import { STORAGE_BUCKET, supabase } from './supabase';
import { compressImageFile } from '../utils/imageCompressor';

export interface DbCatalogRow {
  id: string;
  title: string;
  subtitle: string | null;
  category: BusinessCategory;
  brand: VehicleBrand | null;
  price: string;
  numeric_price: number | null;
  badge: string | null;
  description: string | null;
  highlights: string[] | null;
  images: string[] | null;
  is_quantity_based: boolean | null;
  is_cutout: boolean | null;
  wholesale_note: string | null;
  auto_specs: AutoSpecs | null;
  created_at: string | null;
}

export interface UpsertItemPayload {
  title: string;
  subtitle: string;
  category: BusinessCategory;
  brand?: VehicleBrand | null;
  price: string;
  numericPrice?: number | null;
  badge?: string | null;
  description: string;
  highlights: string[];
  images: string[];
  isQuantityBased: boolean;
  wholesaleNote?: string | null;
}

export function mapDbRowToProduct(row: DbCatalogRow): ProductOrService {
  const isCar = row.category === 'Cars & Autos';
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? '',
    category: row.category,
    brand: row.brand ?? undefined,
    price: row.price,
    numericPrice: typeof row.numeric_price === 'number' ? row.numeric_price : undefined,
    badge: row.badge ?? undefined,
    description: row.description ?? '',
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    images: Array.isArray(row.images) ? row.images : [],
    isQuantityBased: Boolean(row.is_quantity_based),
    isCutout: Boolean(row.is_cutout),
    wholesaleNote: row.wholesale_note ?? undefined,
    autoSpecs:
      row.auto_specs ??
      (isCar
        ? {
            condition: 'Verified Inspection',
            inspectionNote: 'Mechanic / OBD Scan Welcome',
            swapAvailable: true,
          }
        : undefined),
    createdAt: row.created_at ?? undefined,
  };
}

export async function fetchLiveItems(): Promise<ProductOrService[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as DbCatalogRow[]).map(mapDbRowToProduct);
}

export async function uploadCatalogImages(
  files: File[],
  onProgress?: (completed: number, total: number) => void
): Promise<string[]> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const uploadedUrls: string[] = [];

  for (let i = 0; i < files.length; i += 1) {
    const compressed = await compressImageFile(files[i]);
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const storagePath = `items/${uniqueSuffix}-${compressed.file.name}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, compressed.file, {
        cacheControl: '31536000',
        upsert: false,
        contentType: compressed.file.type,
      });

    URL.revokeObjectURL(compressed.previewUrl);

    if (uploadError) {
      throw new Error(`Upload failed for ${files[i].name}: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    uploadedUrls.push(publicUrlData.publicUrl);
    onProgress?.(i + 1, files.length);
  }

  return uploadedUrls;
}

export function extractStoragePathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

export async function deleteStorageImages(urls: string[]): Promise<void> {
  if (!supabase || urls.length === 0) return;

  const paths = urls
    .map(extractStoragePathFromUrl)
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  if (error) {
    console.warn('Could not remove some storage images:', error.message);
  }
}

export async function createCatalogItem(
  payload: UpsertItemPayload
): Promise<ProductOrService> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('items')
    .insert({
      title: payload.title,
      subtitle: payload.subtitle,
      category: payload.category,
      brand: payload.category === 'Cars & Autos' ? (payload.brand ?? null) : null,
      price: payload.price,
      numeric_price: payload.numericPrice ?? null,
      badge: payload.badge || null,
      description: payload.description,
      highlights: payload.highlights,
      images: payload.images,
      is_quantity_based: payload.isQuantityBased,
      wholesale_note: payload.wholesaleNote || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapDbRowToProduct(data as DbCatalogRow);
}

export async function updateCatalogItem(
  id: string,
  payload: UpsertItemPayload
): Promise<ProductOrService> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('items')
    .update({
      title: payload.title,
      subtitle: payload.subtitle,
      category: payload.category,
      brand: payload.category === 'Cars & Autos' ? (payload.brand ?? null) : null,
      price: payload.price,
      numeric_price: payload.numericPrice ?? null,
      badge: payload.badge || null,
      description: payload.description,
      highlights: payload.highlights,
      images: payload.images,
      is_quantity_based: payload.isQuantityBased,
      wholesale_note: payload.wholesaleNote || null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapDbRowToProduct(data as DbCatalogRow);
}

export async function deleteCatalogItem(
  id: string,
  imageUrls: string[]
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  await deleteStorageImages(imageUrls);

  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}
