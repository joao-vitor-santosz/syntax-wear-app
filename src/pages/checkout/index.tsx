import { createFileRoute } from "@tanstack/react-router";
import { Logo } from "../../components/Logo";
import lockIcon from "../../assets/images/lock-icon.png";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { useEffect, useState } from "react";
import type { Address } from "../../interfaces/address";
import formatCurrency from "../../utils/format-currency";

const shippingAddressFormSchema = z.object({
  street: z.string().nonempty("A rua é obrigatória."),
  number: z.coerce.number().min(1, "O número é obrigatório."),
  complement: z.string().optional(),
  neighborhood: z.string().nonempty("O bairro é obrigatório."),
  city: z.string().nonempty("A cidade é obrigatória."),
  state: z.string().nonempty("O estado é obrigatório."),
  zipCode: z.string().min(8, "CEP inválido."),
});

type ShippingAddressFormData = z.infer<typeof shippingAddressFormSchema>;

async function getCep(zipCode: string) {
  const response = await fetch(`https://viacep.com.br/ws/${zipCode}/json/`);
  return response.json();
}

const FRETE_POR_REGIAO: Record<string, number> = {
  Norte: 39.9,
  Nordeste: 29.9,
  "Centro-Oeste": 24.9,
  Sudeste: 14.9,
  Sul: 19.9,
};

export const Route = createFileRoute("/checkout/")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const {
    register,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressFormData>({
    resolver: zodResolver(
      shippingAddressFormSchema,
    ) as unknown as Resolver<ShippingAddressFormData>,
    defaultValues: {
      street: "" as any,
      number: "" as any,
      complement: "" as any,
      neighborhood: "" as any,
      city: "" as any,
      state: "" as any,
      zipCode: "" as any,
    },
    mode: "onBlur",
  });

  const [address, setAddress] = useState<Address | null>(null);
  const [deliveryType, setDeliveryType] = useState<"standard" | "express">(
    "standard",
  );
  const selectedShippingCost = address
    ? address.shippingCost + (deliveryType === "express" ? 7 : 0)
    : null;

  const cepValue = watch("zipCode");

  useEffect(() => {
    if (cepValue.length != 8) return;

    async function fetchData() {
      const data = await getCep(cepValue);

      const shippingCost = FRETE_POR_REGIAO[data.regiao];

      setAddress({
        ...data,
        shippingCost,
      });

      setValue("street", data.logradouro);
      setValue("neighborhood", data.bairro);
      setValue("city", data.localidade);
      setValue("state", data.uf);
    }

    fetchData();
  }, [cepValue]);

  return (
    <div className="min-h-screen">
      <header className="bg-white mb-10">
        <div className="container flex justify-between items-center">
          <Logo />

          <div className="text-black flex items-center gap-2">
            <img src={lockIcon} alt="Ícone de cadeado" />

            <p>100% seguro</p>
          </div>
        </div>
      </header>

      <main className="container grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] text-black gap-8 pb-12">
        <div className="flex flex-col gap-8">
          <section>
            <h1 className="text-2xl font-medium mb-4">Identificação</h1>
            <div className="bg-white rounded-md p-5 md:p-6 border border-gray-light">
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                placeholder="E-mail"
                className="h-12 w-full rounded-md border border-border px-4 outline-none focus:border-primary font-medium mb-4"
              />

              <div className="border border-border rounded-md bg-surface px-4 py-3 flex items-start gap-3">
                <div className="mt-0.5 size-5 rounded-full border border-primary text-primary flex items-center justify-center text-xs">
                  i
                </div>
                <div>
                  <p className="text-sm">
                    Antes de continuar, verifique se o telefone para contato
                    está correto.
                  </p>
                  <p className="font-medium mt-1">Ex: "(13) 98238-2378"</p>
                  <button
                    type="button"
                    className="cursor-pointer text-link text-sm underline mt-2"
                  >
                    editar telefone
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4">Endereço de entrega</h2>
            <div className="bg-white rounded-md p-5 md:p-6 border border-gray-light">
              <div className="mb-5">
                <div className="flex flex-col gap-1 mb-1">
                  <label htmlFor="zipCode" className="text-sm font-medium">
                    CEP
                  </label>
                  <div className="flex gap-3">
                    <input
                      id="zipCode"
                      placeholder="CEP"
                      inputMode="numeric"
                      className="h-12 min-w-0 flex-1 rounded-md border border-border px-4 outline-none focus:border-primary"
                      {...register("zipCode")}
                    />
                    <button
                      type="button"
                      className="h-12 shrink-0 px-8 rounded-md bg-black text-white cursor-pointer disabled:opacity-60"
                    >
                      Buscar
                    </button>
                  </div>
                </div>
                {errors.zipCode && (
                  <p className="text-red-500 text-sm">
                    {errors.zipCode.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label htmlFor="street" className="text-sm font-medium">
                    Rua
                  </label>
                  <input
                    id="street"
                    placeholder="Rua"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("street")}
                  />

                  {errors.street && (
                    <p className="text-red-500 text-sm">
                      {errors.street.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="number" className="text-sm font-medium">
                    Número
                  </label>
                  <input
                    id="number"
                    placeholder="Número"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("number")}
                  />

                  {errors.number && (
                    <p className="text-red-500 text-sm">
                      {errors.number.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="complement" className="text-sm font-medium">
                    Complemento
                  </label>
                  <input
                    id="complement"
                    placeholder="Complemento"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("complement")}
                  />
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label htmlFor="neighborhood" className="text-sm font-medium">
                    Bairro
                  </label>
                  <input
                    id="neighborhood"
                    placeholder="Bairro"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("neighborhood")}
                  />

                  {errors.neighborhood && (
                    <p className="text-red-500 text-sm">
                      {errors.neighborhood.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="city" className="text-sm font-medium">
                    Cidade
                  </label>
                  <input
                    id="city"
                    placeholder="Cidade"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("city")}
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm">
                      {errors.city.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="state" className="text-sm font-medium">
                    Estado
                  </label>
                  <input
                    id="state"
                    placeholder="Estado"
                    className="h-12 rounded-md border border-border px-4 outline-none focus:border-primary"
                    {...register("state")}
                  />

                  {errors.state && (
                    <p className="text-red-500 text-sm">
                      {errors.state.message}
                    </p>
                  )}
                </div>
              </div>

              <label className="mt-5 flex items-center gap-3 text-sm">
                <input type="checkbox" className="size-4 accent-primary" />
                Salvar este endereço
              </label>
            </div>
          </section>

          {address && (
            <section>
              <h2 className="text-2xl font-medium mb-4">Forma de entrega</h2>
              <div className="flex flex-col gap-3">
                <label className="flex items-center justify-between bg-white border border-border rounded-md p-4 cursor-pointer">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      className="accent-primary"
                      checked={deliveryType === "standard"}
                      onChange={() => setDeliveryType("standard")}
                    />
                    <span>
                      <strong className="block">Entrega padrão</strong>
                      <small className="text-gray-text">5 a 7 dias úteis</small>
                    </span>
                  </span>
                  <strong>{formatCurrency(address.shippingCost)}</strong>
                </label>

                <label className="flex items-center justify-between bg-white border border-border rounded-md p-4 cursor-pointer">
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      className="accent-primary"
                      checked={deliveryType === "express"}
                      onChange={() => setDeliveryType("express")}
                    />
                    <span>
                      <strong className="block">Entrega expressa</strong>
                      <small className="text-gray-text">2 a 3 dias úteis</small>
                    </span>
                  </span>
                  <strong>{formatCurrency(address.shippingCost + 7)}</strong>
                </label>
              </div>
            </section>
          )}
        </div>

        <aside className="h-fit lg:sticky lg:top-6 lg:h-[calc(100dvh-116px)] lg:overflow-y-auto scrollbar-hide bg-white rounded-md border border-gray-light p-5 text-text">
          <h2 className="text-xl font-medium mb-5">Resumo do pedido</h2>

          <div className="border-t border-border pt-4 flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <strong>Ainda será implementado</strong>
            </div>
            <div className="flex justify-between">
              <span>Frete</span>
              <strong>
                {selectedShippingCost !== null
                  ? formatCurrency(selectedShippingCost)
                  : "A calcular"}
              </strong>
            </div>
            <div className="border-t border-border pt-3 flex justify-between text-lg">
              <strong>Total</strong>
              <strong>Ainda será implementado</strong>
            </div>
          </div>

          <button
            type="button"
            className="mt-5 w-full h-12 rounded-md bg-primary text-white cursor-pointer hover:bg-primary-hover disabled:opacity-50"
          >
            Continuar para pagamento
          </button>
        </aside>
      </main>

      <footer className="p-4 bg-white">
        <p className="text-[#4A5565] text-center p-4">
          Preços e condições exclusivos para o site www.iplace.com.br e para o
          televendas, podendo sofrer alterações sem prévia notificação. Global
          Distribuição de Bens de Consumo LTDA / www.iplace.com.br / BR 116, km
          223,5, Nº 7350 / Dois Irmãos - RS / CEP 93950-000 / CNPJ:
          89.237.911/0001-40
        </p>
      </footer>
    </div>
  );
}
