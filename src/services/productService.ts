import { notFound } from "@tanstack/react-router";
import type { Product } from "../interfaces/product";

const API_BASE_URL = "http://localhost:3000";
const DEFAULT_LIMIT = 3;

interface GetProductParams {
  page: number;
  limit?: number;
}

interface ProductResponse {
  data: Product[];
  total: number;
  page: number;
  limit: number;
}

function normalizeProduct(product: Product): Product {
  return { ...product, price: Number(product.price) };
}

function normalizeProductResponse(response: ProductResponse): ProductResponse {
  return { ...response, data: response.data.map(normalizeProduct) };
}

export async function getProductById(productId: number): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${productId}`);

  if (response.status === 404) throw notFound();
  if (!response.ok) {
    throw new Error(`Erro ao buscar produto: ${response.statusText}`);
  }

  const product: Product = await response.json();
  return normalizeProduct(product);
}

export async function getProducts({
  page,
  limit = DEFAULT_LIMIT,
}: GetProductParams): Promise<ProductResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });

  const url = `${API_BASE_URL}/products?${params.toString()}`;
  try {
    const response = await fetch(url);

    if (!response.ok)
      throw new Error(`Erro ao buscar produtos: ${response.statusText}`);

    const result: ProductResponse = await response.json();
    return normalizeProductResponse(result);
  } catch (error) {
    if (error instanceof Error) throw error;

    throw new Error("Erro desconhecido ao buscar produtos");
  }
}

// export async function getProductByCategoryId(
//   categoryId: number,
//   paginationParams?: GetProductParams,
// ): Promise<ProductResponse> {
//   const params = new URLSearchParams({
//     page: paginationParams?.page.toString() || "1",
//     limit: (paginationParams?.limit || DEFAULT_LIMIT).toString(),
//     categoryId: categoryId.toString(),
//   });

//   const response = await fetch(`${API_BASE_URL}/products?${params.toString()}`);

//   if (!response.ok) {
//     throw new Error(
//       `Erro ao buscar produtos da categoria: ${response.statusText}`,
//     );
//   }

//   const result: ProductResponse = await response.json();
//   return normalizeProductResponse(result);
// }

export async function getProductDetailById(id: string): Promise<Product | null> {
  const response = await fetch(`http://localhost:3000/products/${id}`);

  if (!response.ok) {
    throw notFound();
  }

  return await response.json();
}
