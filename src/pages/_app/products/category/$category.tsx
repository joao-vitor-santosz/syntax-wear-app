import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductList } from "../../../../components/ProductList";

import { getCategoryByName } from "../../../../services/categoryService";
import { useEffect, useRef, useState } from "react";
import type { Product } from "../../../../interfaces/product";
import { getProductByCategoryId } from "../../../../services/productService";

export const Route = createFileRoute("/_app/products/category/$category")({
  loader: async ({ params }) => {
    const category = await getCategoryByName(params.category);

    return {
      category,
    };
  },

  component: RouteComponent,
  head: () => ({
    meta: [{ title: "Produtos - SyntaxWear" }],
  }),
  notFoundComponent: () => (
    <section className="container pt-44 text-center text-black min-h[80vh] flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-4">Categoria não encontrada</h1>
      <Link to="/products" className="text-accent underline">
        Voltar para produtos
      </Link>
    </section>
  ),
});

function RouteComponent() {
  const { category } = Route.useLoaderData();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadedCategoryId, setLoadedCategoryId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const categoryRequestId = useRef(0);

  useEffect(() => {
    const requestId = categoryRequestId.current + 1;
    categoryRequestId.current = requestId;

    async function loadInitialProducts() {
      try {
        const result = await getProductByCategoryId(category.id, { page: 1 });
        if (requestId !== categoryRequestId.current) return;

        setProducts(result.data);
        setPage(2);
        setHasMore(result.data.length >= result.limit);
        setLoadedCategoryId(category.id);
      } catch (error) {
        if (requestId !== categoryRequestId.current) return;

        console.error("Erro ao carregar produtos: ", error);
        setProducts([]);
        setHasMore(false);
        setLoadedCategoryId(category.id);
      } finally {
        if (requestId === categoryRequestId.current) {
          setLoading(false);
        }
      }
    }

    void loadInitialProducts();

    return () => {
      if (categoryRequestId.current === requestId) {
        categoryRequestId.current = requestId + 1;
      }
    };
  }, [category.id]);

  const isCurrentCategoryLoaded = loadedCategoryId === category.id;
  const visibleProducts = isCurrentCategoryLoaded ? products : [];
  const visibleHasMore = isCurrentCategoryLoaded && hasMore;

  async function loadMore() {
    if (loading || !visibleHasMore) return;

    const requestId = categoryRequestId.current;
    setLoading(true);

    try {
      const filteredProducts = await getProductByCategoryId(category.id, {
        page,
      });

      if (requestId !== categoryRequestId.current) return;

      setProducts((prev) => [...prev, ...filteredProducts.data]);

      if (filteredProducts.data.length < filteredProducts.limit) {
        setHasMore(false);
      } else {
        setPage((prev) => prev + 1);
      }
    } catch (error) {
      if (requestId !== categoryRequestId.current) return;

      console.error("Erro ao carregar produtos: ", error);
      setHasMore(false);
    } finally {
      if (requestId === categoryRequestId.current) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="container mb-10 pt-44 md:pt-54 pb-10 md:px-10 text-black min-h-[80vh] flex flex-col items-center justify-center">
      <h1 className="text-3xl text-center mb-3">Lista de produtos</h1>

      <h2 className="text-center p-4 mb-10">
        Conforto expecional para suas aventuras do dia-a-dia
      </h2>

      {!isCurrentCategoryLoaded || (loading && visibleProducts.length === 0) ? (
        <div className="flex justify-center items-center min-h-100">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#212A2F]"></div>
        </div>
      ) : visibleProducts.length === 0 ? (
        <>
          <p className="text-center">
            Nenhum produto encontrado para esta categoria.
          </p>
          <Link
            to="/products"
            className="text-accent hover:text-accent-hover underline"
          >
            Voltar para produtos
          </Link>
        </>
      ) : (
        <>
          <ProductList products={visibleProducts} />

          {visibleHasMore && (
            <button
              className="bg-[#212A2F] py-3.5 px-7 rounded-xl cursor-pointer mx-auto text-white disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={loadMore}
              disabled={loading}
            >
              {loading ? "Carregando..." : "Carregar mais"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
