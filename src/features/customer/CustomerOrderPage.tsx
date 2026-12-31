import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Trash2,
  X,
} from "lucide-react";
import {
  acaiCreams,
  acaiProduct,
  acaiSizes,
  acaiToppings,
  brasaCategories,
  brasaProducts,
  viraCombo,
  type BrasaCategoryId,
  type BrasaProduct,
} from "@/domain/menu/brasaMenu";
import { formatCurrency } from "@/shared/utils/format";
import "./customer-order.css";

type FormaPagamento = "pix" | "card";
type TipoEntrega = "no-local" | "retirar" | "entregar";
type EtapaCompra = "carrinho" | "checkout" | "aprovado";

interface ItemCarrinho {
  key: string;
  id: number;
  name: string;
  category: BrasaProduct["category"] | "vira-combo";
  price: number;
  quantity: number;
  image: string;
}

interface PedidoDemonstrativo {
  id: string;
  items: ItemCarrinho[];
  deliveryType: TipoEntrega;
  deliveryFee: number;
  total: number;
  payment: FormaPagamento;
}

const TAXA_ENTREGA = 5;
const WHATSAPP = "5584991411592";
const PIX_DEMONSTRATIVO = "BRASA-DEMO-PIX-NAO-PAGAR-00000000";
const MILK_SHAKE_SABORES = ["Morango", "Chocolate", "Creme", "Ovomaltine"];
const MAX_ACAI_CREAMS = 2;
const MAX_ACAI_TOPPINGS = 3;

const normalizeProductSearch = (value: string) =>
  value
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const matchesProductSearch = (text: string, query: string) => {
  const normalizedText = normalizeProductSearch(text);
  const normalizedQuery = normalizeProductSearch(query.trim());
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return (
    terms.every((term) => normalizedText.includes(term)) ||
    normalizedText.replace(/\s+/g, "").includes(normalizedQuery.replace(/\s+/g, ""))
  );
};

function DemoQrCode() {
  const cells = [
    "111111100100101111111",
    "100000101011001000001",
    "101110101100101011101",
    "101110100011001011101",
    "101110101101101011101",
    "100000100101101000001",
    "111111101010101111111",
    "000000001111000000000",
    "101101110010111001101",
    "011010001110010101010",
    "110111101001101110101",
    "001010011101011001100",
    "101101110011110101011",
    "000000001101000010101",
    "111111101011101100110",
    "100000101110001011000",
    "101110101011110101101",
    "101110100110010001011",
    "101110101101101110100",
    "100000101000011001011",
    "111111101110101010101",
  ];

  return (
    <svg
      className="brasa-qr"
      viewBox="0 0 21 21"
      role="img"
      aria-label="QR Code visual demonstrativo, inválido para pagamento"
    >
      <rect width="21" height="21" fill="#fff" />
      {cells.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "1" ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#16130d" />
          ) : null,
        ),
      )}
    </svg>
  );
}

export function CustomerOrderPage() {
  const [activeCategory, setActiveCategory] = useState<BrasaCategoryId | null>(null);
  const [cart, setCart] = useState<ItemCarrinho[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [stage, setStage] = useState<EtapaCompra>("carrinho");
  const [payment, setPayment] = useState<FormaPagamento>("pix");
  const [delivery, setDelivery] = useState<TipoEntrega>("no-local");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [milkShakeFlavor, setMilkShakeFlavor] = useState(MILK_SHAKE_SABORES[0]);
  const [sodaFlavor, setSodaFlavor] = useState("Pepsi");
  const [acaiSizeId, setAcaiSizeId] = useState<string>(acaiSizes[0].id);
  const [selectedAcaiCreams, setSelectedAcaiCreams] = useState<string[]>([]);
  const [selectedAcaiToppings, setSelectedAcaiToppings] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState<PedidoDemonstrativo | null>(null);
  const [notice, setNotice] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const processingTimer = useRef<number | null>(null);

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart],
  );
  const deliveryFee = delivery === "entregar" ? TAXA_ENTREGA : 0;
  const total = subtotal + deliveryFee;
  const selectedAcaiSize = acaiSizes.find((size) => size.id === acaiSizeId) ?? acaiSizes[0];
  const selectedAcaiKey = [
    acaiProduct.id,
    selectedAcaiSize.id,
    ...[...selectedAcaiCreams].sort(),
    ...[...selectedAcaiToppings].sort(),
  ].join("-");
  const selectedAcaiQuantity = cart.find((item) => item.key === selectedAcaiKey)?.quantity ?? 0;
  const hasBurger = cart.some(
    (item) => item.category === "artesanais" || item.category === "simples",
  );

  useEffect(
    () => () => {
      if (processingTimer.current !== null) window.clearTimeout(processingTimer.current);
    },
    [],
  );

  const selectCategory = (categoryId: BrasaCategoryId) => {
    setActiveCategory(categoryId);
    setProductSearch("");
    document.getElementById("menu")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const addToCart = (product: BrasaProduct, variant?: string) => {
    const price = product.price;
    if (price === null) return;
    const name = variant ? `${product.name} — ${variant}` : product.name;
    const key = variant ? `${product.id}-${variant}` : String(product.id);
    setCart((items) => {
      const current = items.find((item) => item.key === key);
      if (current) {
        return items.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...items,
        {
          key,
          id: product.id,
          name,
          category: product.category,
          price,
          quantity: 1,
          image: product.image,
        },
      ];
    });
    setNotice(`${name} adicionado ao carrinho.`);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const addCombo = () => {
    if (!hasBurger) {
      setNotice("Adicione um hambúrguer para ver o adicional demonstrativo.");
      window.setTimeout(() => setNotice(""), 2600);
      return;
    }
    const key = String(viraCombo.id);
    setCart((items) => {
      const current = items.find((item) => item.key === key);
      if (current) {
        return items.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...items,
        {
          key,
          id: viraCombo.id,
          name: viraCombo.name,
          category: "vira-combo",
          price: viraCombo.price,
          quantity: 1,
          image: viraCombo.image,
        },
      ];
    });
    setNotice("Vira Combo demonstrativo adicionado.");
    window.setTimeout(() => setNotice(""), 2200);
  };

  const changeQuantity = (key: string, delta: number) => {
    setCart((items) =>
      items
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (key: string) => {
    setCart((items) => items.filter((item) => item.key !== key));
  };

  const toggleAcaiCream = (cream: string) => {
    setSelectedAcaiCreams((selected) => {
      if (selected.includes(cream)) return selected.filter((item) => item !== cream);
      if (selected.length >= MAX_ACAI_CREAMS) return selected;
      return [...selected, cream];
    });
  };

  const toggleAcaiTopping = (topping: string) => {
    setSelectedAcaiToppings((selected) => {
      if (selected.includes(topping)) return selected.filter((item) => item !== topping);
      if (selected.length >= MAX_ACAI_TOPPINGS) return selected;
      return [...selected, topping];
    });
  };

  const addAcaiToCart = () => {
    const options = [
      selectedAcaiCreams.length ? `Cremes: ${selectedAcaiCreams.join(", ")}` : "",
      selectedAcaiToppings.length ? `Coberturas: ${selectedAcaiToppings.join(", ")}` : "",
    ].filter(Boolean);
    const name = `Açaí ${selectedAcaiSize.label}${options.length ? ` — ${options.join(" — ")}` : ""}`;

    setCart((items) => {
      const current = items.find((item) => item.key === selectedAcaiKey);
      if (current) {
        return items.map((item) =>
          item.key === selectedAcaiKey ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...items,
        {
          key: selectedAcaiKey,
          id: acaiProduct.id,
          name,
          category: "acai",
          price: selectedAcaiSize.price,
          quantity: 1,
          image: acaiProduct.image,
        },
      ];
    });
    setNotice(`${name} adicionado ao carrinho.`);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const copyDemoPix = async () => {
    setCopied(false);
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(PIX_DEMONSTRATIVO);
      setCopied(true);
    } catch {
      setCopyError(true);
    }
  };

  const confirmDemoPayment = () => {
    if (!customerName.trim() || (delivery === "entregar" && !address.trim())) return;
    setProcessing(true);
    const receipt: PedidoDemonstrativo = {
      id: `DEMO-${Date.now().toString().slice(-6)}`,
      items: cart.map((item) => ({ ...item })),
      deliveryType: delivery,
      deliveryFee,
      total,
      payment,
    };
    processingTimer.current = window.setTimeout(() => {
      setOrder(receipt);
      setStage("aprovado");
      setProcessing(false);
      processingTimer.current = null;
    }, 650);
  };

  const finishDemo = () => {
    setCart([]);
    setOrder(null);
    setStage("carrinho");
    setCartOpen(false);
    setCustomerName("");
    setPhone("");
    setAddress("");
    setDelivery("no-local");
    setPayment("pix");
  };

  const categoryContent = (categoryId: BrasaCategoryId, matchingProducts?: BrasaProduct[]) => {
    if (categoryId === "vira-combo") {
      return (
        <article className="brasa-combo-card">
          <div className="brasa-combo-image">
            <img src={viraCombo.image} alt={viraCombo.imageAlt} loading="lazy" />
            <span className="brasa-combo-stamp">
              <Sparkles size={15} /> OFERTA DA CASA
            </span>
          </div>
          <div className="brasa-combo-copy">
            <span className="brasa-eyebrow">ADICIONAL DEMONSTRATIVO</span>
            <h3>
              Qualquer hambúrguer <span>+ R$ 13,00</span>
            </h3>
            <p>Acompanhamentos não especificados. Esta é somente uma demonstração da oferta.</p>
            <button
              type="button"
              onClick={addCombo}
              disabled={!hasBurger}
              className="brasa-add-button"
            >
              <Plus size={17} />{" "}
              {hasBurger ? "Adicionar adicional" : "Adicione um hambúrguer primeiro"}
            </button>
          </div>
        </article>
      );
    }

    if (categoryId === "acai") {
      return (
        <article className="brasa-acai-builder">
          <div className="brasa-acai-banner">
            <img src={acaiProduct.image} alt={acaiProduct.imageAlt} />
            <div>
              <span className="brasa-eyebrow">MONTE DO SEU JEITO</span>
              <h3>Açaí personalizado</h3>
              <p>Seu açaí, suas combinações favoritas.</p>
            </div>
          </div>

          <div className="brasa-acai-content">
            <p className="brasa-acai-demo-price">Valores demonstrativos para apresentação</p>

            <section className="brasa-acai-step" aria-labelledby="acai-size-heading">
              <div className="brasa-acai-step-title">
                <span>1</span>
                <div>
                  <h4 id="acai-size-heading">Escolha o tamanho</h4>
                  <p>Selecione sua porção</p>
                </div>
              </div>
              <div className="brasa-acai-sizes" role="group" aria-labelledby="acai-size-heading">
                {acaiSizes.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    className={selectedAcaiSize.id === size.id ? "selected" : ""}
                    aria-pressed={selectedAcaiSize.id === size.id}
                    onClick={() => setAcaiSizeId(size.id)}
                  >
                    <strong>{size.label}</strong>
                    <span>{formatCurrency(size.price)}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="brasa-acai-step" aria-labelledby="acai-cream-heading">
              <div className="brasa-acai-step-title">
                <span>2</span>
                <div>
                  <h4 id="acai-cream-heading">Escolha seus cremes</h4>
                  <p>
                    Até {MAX_ACAI_CREAMS} inclusos · {selectedAcaiCreams.length}/{MAX_ACAI_CREAMS}{" "}
                    selecionados
                  </p>
                </div>
              </div>
              <div className="brasa-acai-options" role="group" aria-labelledby="acai-cream-heading">
                {acaiCreams.map((cream) => {
                  const selected = selectedAcaiCreams.includes(cream);
                  return (
                    <button
                      key={cream}
                      type="button"
                      className={selected ? "selected" : ""}
                      aria-pressed={selected}
                      disabled={!selected && selectedAcaiCreams.length >= MAX_ACAI_CREAMS}
                      onClick={() => toggleAcaiCream(cream)}
                    >
                      {selected && <CheckCircle2 size={15} aria-hidden="true" />}
                      {cream}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="brasa-acai-step" aria-labelledby="acai-topping-heading">
              <div className="brasa-acai-step-title">
                <span>3</span>
                <div>
                  <h4 id="acai-topping-heading">Escolha as coberturas</h4>
                  <p>
                    Até {MAX_ACAI_TOPPINGS} inclusas · {selectedAcaiToppings.length}/
                    {MAX_ACAI_TOPPINGS} selecionadas
                  </p>
                </div>
              </div>
              <div
                className="brasa-acai-options"
                role="group"
                aria-labelledby="acai-topping-heading"
              >
                {acaiToppings.map((topping) => {
                  const selected = selectedAcaiToppings.includes(topping);
                  return (
                    <button
                      key={topping}
                      type="button"
                      className={selected ? "selected" : ""}
                      aria-pressed={selected}
                      disabled={!selected && selectedAcaiToppings.length >= MAX_ACAI_TOPPINGS}
                      onClick={() => toggleAcaiTopping(topping)}
                    >
                      {selected && <CheckCircle2 size={15} aria-hidden="true" />}
                      {topping}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="brasa-acai-order">
              <div>
                <span>Seu açaí · {selectedAcaiSize.label}</span>
                <strong>{formatCurrency(selectedAcaiSize.price)}</strong>
              </div>
              {selectedAcaiQuantity > 0 ? (
                <div
                  className="brasa-product-quantity"
                  aria-label={`${selectedAcaiQuantity} açaí no carrinho`}
                >
                  <button
                    type="button"
                    onClick={() => changeQuantity(selectedAcaiKey, -1)}
                    aria-label="Remover um açaí desta montagem"
                  >
                    <Minus size={17} />
                  </button>
                  <span>{selectedAcaiQuantity} no pedido</span>
                  <button
                    type="button"
                    onClick={addAcaiToCart}
                    aria-label="Adicionar mais um açaí desta montagem"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              ) : (
                <button type="button" className="brasa-primary-button" onClick={addAcaiToCart}>
                  <Plus size={17} /> Adicionar ao carrinho ·{" "}
                  {formatCurrency(selectedAcaiSize.price)}
                </button>
              )}
            </div>
          </div>
        </article>
      );
    }

    const products =
      matchingProducts ?? brasaProducts.filter((product) => product.category === categoryId);

    return products.length > 0 ? (
      <div className="brasa-product-grid">
        {products.map((product) => {
          const variant =
            product.id === 1402
              ? sodaFlavor
              : product.category === "milk-shake"
                ? milkShakeFlavor
                : undefined;
          const productKey = variant ? `${product.id}-${variant}` : String(product.id);
          const quantity = cart.find((item) => item.key === productKey)?.quantity ?? 0;

          return (
            <article className="brasa-product-card" key={product.id}>
              <div className="brasa-product-image">
                <img src={product.image} alt={product.imageAlt} loading="lazy" />
                {product.category === "artesanais" && (
                  <span className="brasa-image-tag">
                    <Flame size={13} /> NA BRASA
                  </span>
                )}
              </div>
              <div className="brasa-product-info">
                <div className="brasa-product-title">
                  <h3>{product.name}</h3>
                  <strong>
                    {product.price === null ? "A consultar" : formatCurrency(product.price)}
                  </strong>
                </div>
                {product.description && <p>{product.description}</p>}
                {product.id === 1402 && (
                  <label className="brasa-variant-label">
                    Sabor
                    <select
                      value={sodaFlavor}
                      onChange={(event) => setSodaFlavor(event.target.value)}
                    >
                      <option>Pepsi</option>
                      <option>Guaraná</option>
                    </select>
                  </label>
                )}
                {product.category === "milk-shake" && (
                  <label className="brasa-variant-label">
                    Sabor
                    <select
                      value={milkShakeFlavor}
                      onChange={(event) => setMilkShakeFlavor(event.target.value)}
                    >
                      {MILK_SHAKE_SABORES.map((flavor) => (
                        <option key={flavor}>{flavor}</option>
                      ))}
                    </select>
                  </label>
                )}
                {product.price === null ? (
                  <a
                    className="brasa-consult-button"
                    href={`https://wa.me/${WHATSAPP}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={16} /> Consultar no WhatsApp
                  </a>
                ) : quantity > 0 ? (
                  <div className="brasa-product-quantity" aria-label={`${quantity} no carrinho`}>
                    <button
                      type="button"
                      onClick={() => changeQuantity(productKey, -1)}
                      aria-label={`Remover uma unidade de ${product.name}`}
                    >
                      <Minus size={17} />
                    </button>
                    <span>{quantity} no pedido</span>
                    <button
                      type="button"
                      onClick={() => addToCart(product, variant)}
                      aria-label={`Adicionar mais uma unidade de ${product.name}`}
                    >
                      <Plus size={17} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="brasa-add-button"
                    onClick={() => addToCart(product, variant)}
                  >
                    <Plus size={17} /> Adicionar
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    ) : null;
  };

  const cartContents = (isModal: boolean) => (
    <section
      className={`brasa-cart ${isModal ? "brasa-cart-modal" : ""}`}
      aria-label="Carrinho e checkout"
      role={isModal ? "dialog" : undefined}
      aria-modal={isModal ? true : undefined}
    >
      <div className="brasa-cart-heading">
        <div className="brasa-cart-title">
          {stage === "carrinho" ? (
            <ShoppingCart size={21} />
          ) : stage === "checkout" ? (
            <CreditCard size={21} />
          ) : (
            <CheckCircle2 size={21} />
          )}
          <div>
            <h2>
              {stage === "carrinho"
                ? "Seu pedido"
                : stage === "checkout"
                  ? "Finalizar pedido"
                  : "Pagamento aprovado"}
            </h2>
            {stage === "carrinho" && (
              <span>
                {itemCount} {itemCount === 1 ? "item" : "itens"}
              </span>
            )}
          </div>
        </div>
        {isModal && (
          <button
            type="button"
            autoFocus={isModal}
            className="brasa-icon-button"
            onClick={() => setCartOpen(false)}
            aria-label="Fechar carrinho"
          >
            <X size={21} />
          </button>
        )}
      </div>

      <div className={`brasa-cart-body ${isModal ? "brasa-cart-scroll" : ""}`}>
        {stage === "aprovado" && order ? (
          <div className="brasa-success">
            <div className="brasa-success-icon">
              <CheckCircle2 size={30} />
            </div>
            <span className="brasa-eyebrow">SIMULAÇÃO CONCLUÍDA</span>
            <h3>Pagamento aprovado!</h3>
            <p className="brasa-demo-note">
              Pagamento demonstrativo — nenhuma cobrança foi realizada.
            </p>
            <div className="brasa-receipt">
              <div className="brasa-receipt-order">
                <span>Pedido demonstrativo</span>
                <strong>{order.id}</strong>
              </div>
              {order.items.map((item) => (
                <div className="brasa-receipt-line" key={item.key}>
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <strong>{formatCurrency(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div className="brasa-receipt-line">
                <span>
                  {order.deliveryType === "entregar"
                    ? "Entrega"
                    : order.deliveryType === "retirar"
                      ? "Retirada"
                      : "No local"}
                </span>
                <strong>{formatCurrency(order.deliveryFee)}</strong>
              </div>
              <div className="brasa-receipt-total">
                <span>Total demonstrativo</span>
                <strong>{formatCurrency(order.total)}</strong>
              </div>
              <p>Forma de pagamento simulada: {order.payment === "pix" ? "Pix" : "Cartão"}</p>
            </div>
            <button
              type="button"
              className="brasa-primary-button brasa-full-button"
              onClick={finishDemo}
            >
              Voltar ao cardápio <ArrowRight size={17} />
            </button>
          </div>
        ) : stage === "checkout" ? (
          <div className="brasa-checkout">
            <button
              type="button"
              className="brasa-back-button"
              onClick={() => setStage("carrinho")}
            >
              <ArrowLeft size={16} /> Voltar ao carrinho
            </button>
            <p className="brasa-step-label">01 / DADOS E PAGAMENTO</p>
            <label className="brasa-field">
              Seu nome
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                autoComplete="name"
                placeholder="Como podemos chamar você?"
                required
              />
            </label>
            <label className="brasa-field">
              WhatsApp <span>(opcional, somente demonstração)</span>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="(84) 99999-9999"
              />
            </label>
            <div className="brasa-field">
              <span>Como receber</span>
              <div className="brasa-choice-row">
                <button
                  type="button"
                  className={delivery === "no-local" ? "brasa-choice active" : "brasa-choice"}
                  onClick={() => setDelivery("no-local")}
                >
                  <Store size={17} /> No local <small>Grátis</small>
                </button>
                <button
                  type="button"
                  className={delivery === "retirar" ? "brasa-choice active" : "brasa-choice"}
                  onClick={() => setDelivery("retirar")}
                >
                  <Store size={17} /> Retirar <small>Grátis</small>
                </button>
                <button
                  type="button"
                  className={delivery === "entregar" ? "brasa-choice active" : "brasa-choice"}
                  onClick={() => setDelivery("entregar")}
                >
                  <Bike size={17} /> Entrega <small>R$ 5,00</small>
                </button>
              </div>
            </div>
            {delivery === "entregar" && (
              <label className="brasa-field">
                Endereço para entrega
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  autoComplete="street-address"
                  placeholder="Rua, número e bairro"
                  required
                />
              </label>
            )}
            <div
              className="brasa-payment-options"
              role="radiogroup"
              aria-label="Forma de pagamento demonstrativa"
            >
              <span className="brasa-field-label">Pagamento demonstrativo</span>
              <button
                type="button"
                role="radio"
                aria-checked={payment === "pix"}
                className={
                  payment === "pix" ? "brasa-payment-option active" : "brasa-payment-option"
                }
                onClick={() => setPayment("pix")}
              >
                <QrCode size={19} />
                <span>
                  <strong>Pix</strong>
                  <small>QR de demonstração</small>
                </span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={payment === "card"}
                className={
                  payment === "card" ? "brasa-payment-option active" : "brasa-payment-option"
                }
                onClick={() => setPayment("card")}
              >
                <CreditCard size={19} />
                <span>
                  <strong>Cartão</strong>
                  <small>Simulação sem dados de cartão</small>
                </span>
              </button>
            </div>
            {payment === "pix" ? (
              <div className="brasa-pix-demo">
                <DemoQrCode />
                <div>
                  <strong>Pix demonstrativo</strong>
                  <p>QR visual e código fictício, inválidos para pagamento real.</p>
                </div>
                <div className="brasa-pix-copy">
                  <code>{PIX_DEMONSTRATIVO}</code>
                  <button
                    type="button"
                    onClick={copyDemoPix}
                    aria-label="Copiar código Pix demonstrativo"
                  >
                    <Copy size={16} />
                  </button>
                </div>
                {copied && (
                  <span className="brasa-copy-feedback" role="status">
                    Código demonstrativo copiado.
                  </span>
                )}
                {copyError && (
                  <span className="brasa-copy-feedback error" role="status">
                    Cópia indisponível neste navegador. O código acima é fictício.
                  </span>
                )}
              </div>
            ) : (
              <div className="brasa-card-demo">
                <CreditCard size={20} />
                <p>
                  Você não precisa informar número, validade ou código de segurança. A aprovação
                  exibida é apenas uma simulação.
                </p>
              </div>
            )}
            <p className="brasa-demo-note">
              Pagamento demonstrativo — nenhuma cobrança foi realizada. Os dados desta tela não são
              salvos.
            </p>
            <div className="brasa-total-box">
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div>
                <span>Taxa de entrega</span>
                <strong>{formatCurrency(deliveryFee)}</strong>
              </div>
              <div className="brasa-total">
                <span>Total</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>
            <button
              type="button"
              className="brasa-primary-button brasa-full-button"
              onClick={confirmDemoPayment}
              disabled={
                !customerName.trim() || (delivery === "entregar" && !address.trim()) || processing
              }
            >
              {processing ? (
                <>
                  <span className="brasa-spinner" /> Processando demonstração…
                </>
              ) : (
                <>
                  Confirmar pagamento demonstrativo <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="brasa-cart-empty">
            <ShoppingBag size={27} />
            <strong>Seu carrinho está vazio</strong>
            <span>Escolha seus favoritos na brasa.</span>
          </div>
        ) : (
          <>
            <ul className="brasa-cart-list">
              {cart.map((item) => (
                <li className="brasa-cart-item" key={item.key}>
                  <img src={item.image} alt="" />
                  <div className="brasa-cart-item-main">
                    <strong>{item.name}</strong>
                    <span>{formatCurrency(item.price)} cada</span>
                    <div className="brasa-quantity">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.key, -1)}
                        aria-label={`Diminuir ${item.name}`}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.key, 1)}
                        aria-label={`Aumentar ${item.name}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="brasa-cart-item-end">
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="brasa-total-box">
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div>
                <span>Entrega</span>
                <span className="brasa-muted">Calculada no checkout</span>
              </div>
              <div className="brasa-total">
                <span>Total parcial</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
            </div>
            <button
              type="button"
              className="brasa-primary-button brasa-full-button"
              onClick={() => {
                setStage("checkout");
                setCartOpen(true);
              }}
            >
              Continuar para checkout <ArrowRight size={17} />
            </button>
            <p className="brasa-cart-disclaimer">
              Checkout demonstrativo. Nenhum pedido será enviado ou salvo.
            </p>
          </>
        )}
      </div>
    </section>
  );

  const selectedCategory = brasaCategories.find((category) => category.id === activeCategory);
  const hasSearch = productSearch.trim().length > 0;
  const matchingProducts = hasSearch
    ? brasaProducts.filter((product) =>
        matchesProductSearch(`${product.name} ${product.description}`, productSearch),
      )
    : [];
  const matchingCategories = brasaCategories
    .filter((category) => category.id !== "vira-combo")
    .map((category) => ({
      category,
      products: matchingProducts.filter((product) => product.category === category.id),
    }))
    .filter((group) => group.products.length > 0);
  const comboMatches =
    hasSearch && matchesProductSearch(`${viraCombo.name} ${viraCombo.description}`, productSearch);
  const searchResultCount = matchingProducts.length + (comboMatches ? 1 : 0);

  return (
    <div className="brasa-page">
      <header className="brasa-header">
        <a className="brasa-brand" href="#inicio" aria-label="Brasa Burger, início">
          <span className="brasa-brand-mark">
            <Flame size={25} fill="currentColor" />
          </span>
          <span>
            <strong>
              BRASA <em>BURGER</em>
            </strong>
            <small>HAMBÚRGUER ARTESANAL</small>
          </span>
        </a>
        <nav className="brasa-header-nav" aria-label="Navegação principal">
          <a href="#menu">Cardápio</a>
          <a href="#contato">Contato</a>
        </nav>
        <a href="#menu" className="brasa-header-cta">
          <ShoppingBag size={17} /> Peça agora
        </a>
        <button
          type="button"
          className="brasa-mobile-cart"
          onClick={() => {
            setCartOpen(true);
            setStage("carrinho");
          }}
          aria-label={`Abrir carrinho, ${itemCount} ${itemCount === 1 ? "item" : "itens"}, total ${formatCurrency(total)}`}
        >
          <span className="brasa-mobile-cart-icon">
            <ShoppingCart size={20} />
            <b>{itemCount}</b>
          </span>
          <span>
            <small>Ver carrinho</small>
            <strong>{formatCurrency(total)}</strong>
          </span>
        </button>
      </header>

      <main id="inicio">
        <section className="brasa-hero">
          <div className="brasa-hero-content">
            <span className="brasa-hero-kicker">
              <Flame size={15} /> HAMBÚRGUER ARTESANAL
            </span>
            <h1>
              Sabor de
              <br />
              <span>verdade!</span>
            </h1>
            <p>
              Hambúrguer artesanal feito na brasa, ingredientes caprichados e aquele sabor que chama
              todo mundo pra mesa.
            </p>
            <a className="brasa-primary-button" href="#menu">
              Ver cardápio <ArrowRight size={18} />
            </a>
            <div className="brasa-hero-footnote">
              <span>
                <Clock3 size={15} /> Feito na hora
              </span>
              <i /> Sabor de verdade, sem atalhos.
            </div>
          </div>
          <div
            className="brasa-hero-photo"
            role="img"
            aria-label="Hambúrguer artesanal suculento com queijo e pão tostado"
          >
            <div className="brasa-hero-badge">
              <span>DA</span>
              <strong>BRASA</strong>
              <span>COM AMOR</span>
            </div>
            <div className="brasa-photo-caption">
              <Flame size={17} /> GRELHADO NA HORA
            </div>
          </div>
          <div className="brasa-flame-glow" aria-hidden="true" />
        </section>

        <section className="brasa-menu-wrap" id="menu">
          <div className="brasa-menu-heading">
            <div>
              <span className="brasa-eyebrow">ESCOLHA SEU FAVORITO</span>
              <h2>
                Cardápio <em>da casa</em>
              </h2>
            </div>
            <p>Feito com carinho. Servido quentinho.</p>
          </div>
          <label className="brasa-product-search brasa-global-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Buscar em todo o cardápio</span>
            <input
              type="search"
              value={productSearch}
              onChange={(event) => {
                setProductSearch(event.target.value);
              }}
              placeholder="O que você está procurando?"
            />
            {productSearch && (
              <button type="button" onClick={() => setProductSearch("")} aria-label="Limpar busca">
                <X size={16} />
              </button>
            )}
          </label>
          <nav className="brasa-category-nav" aria-label="Categorias do cardápio">
            {brasaCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={!hasSearch && activeCategory === category.id}
                className={!hasSearch && activeCategory === category.id ? "active" : ""}
                onClick={() => selectCategory(category.id)}
              >
                {category.label}
              </button>
            ))}
          </nav>
          <div className="brasa-layout">
            <div className="brasa-sections">
              {hasSearch ? (
                searchResultCount > 0 ? (
                  <>
                    <p className="brasa-search-result-count" role="status">
                      {searchResultCount} {searchResultCount === 1 ? "resultado" : "resultados"}{" "}
                      para “{productSearch.trim()}”
                    </p>
                    {matchingCategories.map(({ category, products }) => (
                      <section
                        className="brasa-menu-section brasa-search-category"
                        key={category.id}
                      >
                        <div className="brasa-section-heading">
                          <div>
                            <span className="brasa-eyebrow">{category.eyebrow}</span>
                            <h2>{category.label}</h2>
                          </div>
                          <p>{category.description}</p>
                        </div>
                        {categoryContent(category.id, products)}
                      </section>
                    ))}
                    {comboMatches && (
                      <section className="brasa-menu-section brasa-search-category">
                        <div className="brasa-section-heading">
                          <div>
                            <span className="brasa-eyebrow">Oferta demonstrativa</span>
                            <h2>Vira Combo</h2>
                          </div>
                          <p>Uma oferta para acompanhar qualquer hambúrguer.</p>
                        </div>
                        {categoryContent("vira-combo")}
                      </section>
                    )}
                  </>
                ) : (
                  <div className="brasa-menu-empty brasa-no-results" role="status">
                    <Search size={23} aria-hidden="true" />
                    <strong>Nenhum produto encontrado</strong>
                    <span>Experimente buscar por outro nome ou ingrediente.</span>
                  </div>
                )
              ) : selectedCategory ? (
                <section className="brasa-menu-section" id={`categoria-${selectedCategory.id}`}>
                  <div className="brasa-section-heading">
                    <div>
                      <span className="brasa-eyebrow">{selectedCategory.eyebrow}</span>
                      <h2>{selectedCategory.label}</h2>
                    </div>
                    <p>{selectedCategory.description}</p>
                  </div>
                  {categoryContent(selectedCategory.id)}
                </section>
              ) : (
                <div className="brasa-menu-empty" role="status">
                  <Flame size={25} aria-hidden="true" />
                  <strong>Escolha uma categoria</strong>
                  <span>Toque em uma opção acima para ver os produtos do cardápio.</span>
                </div>
              )}
            </div>
            <aside className="brasa-desktop-cart">{cartContents(false)}</aside>
          </div>
        </section>
      </main>

      <footer className="brasa-footer" id="contato">
        <div className="brasa-footer-brand">
          <span className="brasa-brand-mark">
            <Flame size={22} fill="currentColor" />
          </span>
          <div>
            <strong>BRASA BURGER</strong>
            <span>Sabor de verdade!</span>
          </div>
        </div>
        <p>Hambúrguer artesanal, feito na brasa e com muito sabor.</p>
        <div className="brasa-footer-contact">
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">
            <MessageCircle size={18} /> (84) 99141-1592
          </a>
          <span>
            <MapPin size={18} /> Rua Mira Mangue, 420A
          </span>
        </div>
        <small>© BRASA BURGER · Hambúrguer artesanal</small>
      </footer>

      {notice && (
        <div className="brasa-toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}

      {cartOpen && (
        <div
          className="brasa-cart-overlay"
          role="presentation"
          onKeyDown={(event) => {
            if (event.key === "Escape") setCartOpen(false);
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          {cartContents(true)}
        </div>
      )}
    </div>
  );
}
