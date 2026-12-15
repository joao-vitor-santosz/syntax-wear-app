import {
  createFileRoute,
  Link,
  notFound,
  useLoaderData,
} from "@tanstack/react-router";
import { getProductDetailById } from "../../../services/productService";
import formatCurrency from "../../../utils/format-currency";
import { useContext } from "react";
import { CartContext } from "../../../contexts/CartContext/CartContext";
import { CEPForm } from "../../../components/CEPForm";

export const Route = createFileRoute("/_app/products/$productId")({
  loader: async ({ params }) => {
    const product = await getProductDetailById(params.productId);

    if (product === null) {
      throw notFound();
    }

    return { product };
  },
  component: RouteComponent,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Produto não encontrado - Produtos - SyntaxWear" }],
      };
    }

    return {
      meta: [{ title: `${loaderData?.product?.name} - Produtos - SyntaxWear` }],
    };
  },
  notFoundComponent: () => (
    <section className="container text-black text-center mb-10 pt-44 md:pt-54 pb-10 md:px-10 min-h-[80vh] flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-4">Produto não encontrado</h1>
      <p className="mb-6">
        O produto que você está procurando não existe ou foi removido.
      </p>
      <Link
        to="/products"
        className="text-accent hover:text-accent-hover underline"
      >
        Voltar para produtos
      </Link>
    </section>
  ),
});

function RouteComponent() {
  const { addToCart } = useContext(CartContext);
  const { product } = useLoaderData({ from: Route.id });

  const originalPrice = product.price;
  const discountPrice = originalPrice * 0.9;

  const inInstallmentsPrice = originalPrice / 6;

  return (
    <section className="container mb-10 pt-44 md:pt-54 pb-10 md:px-10">
      <nav className="text-black text-sm mb-15 ml-5">
        <Link to="/">Home</Link> / <Link to="/products">Produtos</Link> /{" "}
        <span className="font-semibold">{product.name}</span>
      </nav>

      <div className="flex flex-col lg:flex-row justify-center gap-10">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-125 m-auto bg-white rounded-2xl"
        />

        <div className="text-black">
          <h1 className="text-4xl font-bold mb-1">{product.name}</h1>

          <p className="mb-2">Cor: {product.colors[0]}</p>

          <p className="line-through text-sm text-[#878787]">
            {formatCurrency(originalPrice)}
          </p>

          <p className="text-3xl font-bold mb-2">
            {formatCurrency(discountPrice)} no PIX
          </p>

          <p className="text-sm text-[#878787]">
            Você economiza: <span className="font-semibold">10%</span>
          </p>

          <p className="mb-2">
            ou <span className="text-[#38373A] font-semibold">6X</span> de{" "}
            <span className="text-[#38373A] font-semibold">
              {formatCurrency(inInstallmentsPrice)}
            </span>
          </p>

          <p className="max-w-125 my-5">{product.description}</p>

          <div className="mb-6">
            <p className="text-sm">Calcular o prazo de entrega</p>

            <CEPForm />
          </div>

          <button
            className="bg-black text-white rounded-md p-5 w-full cursor-pointer hover:bg-gray-800"
            onClick={() => addToCart(product)}
          >
            Adicionar ao carrinho
          </button>
        </div>
      </div>
    </section>
  );
}
