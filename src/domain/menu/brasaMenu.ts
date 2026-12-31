export type BrasaCategoryId =
  | "artesanais"
  | "simples"
  | "porcoes"
  | "pasteis"
  | "bebidas"
  | "vira-combo"
  | "milk-shake"
  | "acai";

export interface BrasaProduct {
  id: number;
  name: string;
  description: string;
  price: number | null;
  category: Exclude<BrasaCategoryId, "vira-combo">;
  image: string;
  imageAlt: string;
}

export interface BrasaCategory {
  id: BrasaCategoryId;
  label: string;
  eyebrow: string;
  description: string;
}

export const brasaCategories: BrasaCategory[] = [
  {
    id: "artesanais",
    label: "Artesanais",
    eyebrow: "Na brasa",
    description: "Blend artesanal, ingredientes frescos e muito sabor.",
  },
  {
    id: "simples",
    label: "Hambúrgueres simples",
    eyebrow: "Clássicos da casa",
    description: "Os clássicos que matam a fome de verdade.",
  },
  {
    id: "porcoes",
    label: "Porções",
    eyebrow: "Pra compartilhar",
    description: "Porções douradas e crocantes, feitas na hora.",
  },
  {
    id: "pasteis",
    label: "Pastéis",
    eyebrow: "Massa crocante",
    description: "Recheios caprichados em massa sequinha.",
  },
  {
    id: "bebidas",
    label: "Bebidas",
    eyebrow: "Geladinhas",
    description: "Escolha sua bebida para acompanhar.",
  },
  {
    id: "vira-combo",
    label: "Vira Combo",
    eyebrow: "Oferta demonstrativa",
    description: "Uma oferta para acompanhar qualquer hambúrguer.",
  },
  {
    id: "milk-shake",
    label: "Milk Shake",
    eyebrow: "Cremoso",
    description: "Um milk shake gelado para fechar com chave de ouro.",
  },
  {
    id: "acai",
    label: "Açaí",
    eyebrow: "Monte do seu jeito",
    description: "Escolha o tamanho, seus cremes favoritos e coberturas.",
  },
];

const burgerImage = "/assets/brasa-burger.jpg";
const baconBurgerImage = "/assets/brasa-burger-bacon.jpg";
const friesImage = "/assets/brasa-fries.jpg";
const pastelImage = "/assets/brasa-pastel.jpg";
const drinksImage = "/assets/brasa-drinks.jpg";
const milkshakeImage = "/assets/brasa-milkshake.jpg";
const acaiImage = "/assets/brasa-acai.jpg";

export const acaiSizes = [
  { id: "300ml", label: "300 ml", price: 15 },
  { id: "500ml", label: "500 ml", price: 20 },
  { id: "700ml", label: "700 ml", price: 25 },
] as const;

export const acaiCreams = [
  "Creme de ninho",
  "Creme de avelã",
  "Creme de paçoca",
  "Brigadeiro",
  "Doce de leite",
];

export const acaiToppings = [
  "Leite condensado",
  "Granola",
  "Granulado",
  "Paçoca",
  "Confete",
  "Morango",
  "Banana",
  "Leite em pó",
];

export const acaiProduct: BrasaProduct = {
  id: 1701,
  name: "Açaí personalizado",
  description:
    "Açaí na tigela. Escolha 300 ml, 500 ml ou 700 ml, até 2 cremes e até 3 coberturas. Cremes: creme de ninho, creme de avelã, creme de paçoca, brigadeiro e doce de leite. Coberturas: leite condensado, granola, granulado, paçoca, confete, morango, banana e leite em pó.",
  price: acaiSizes[0].price,
  category: "acai",
  image: acaiImage,
  imageAlt: "Tigela de açaí com frutas e coberturas",
};

export const brasaProducts: BrasaProduct[] = [
  {
    id: 1001,
    name: "Brasa Júnior",
    description:
      "Pão brioche, salada, blend de 140 g, queijo cheddar ou mussarela e molho da casa.",
    price: 18,
    category: "artesanais",
    image: burgerImage,
    imageAlt: "Hambúrguer artesanal com queijo no pão brioche",
  },
  {
    id: 1002,
    name: "Brasa Bacon",
    description:
      "Pão brioche, salada, blend de 140 g, queijo mussarela ou cheddar, bacon, cebola caramelizada, crispy ou cebola roxa e molho da casa.",
    price: 23,
    category: "artesanais",
    image: baconBurgerImage,
    imageAlt: "Hambúrguer artesanal com bacon e queijo",
  },
  {
    id: 1003,
    name: "Brasa Duplo",
    description:
      "Pão brioche, salada, dois blends de 140 g, queijo mussarela ou cheddar, bacon, cebola caramelizada, crispy ou cebola roxa e molho da casa.",
    price: 32,
    category: "artesanais",
    image: baconBurgerImage,
    imageAlt: "Hambúrguer artesanal duplo com queijo",
  },
  {
    id: 1004,
    name: "Brasa Tropical",
    description:
      "Pão brioche, salada, blend de 140 g, queijo coalho, cebola caramelizada e molho da casa.",
    price: 23,
    category: "artesanais",
    image: burgerImage,
    imageAlt: "Hambúrguer artesanal com queijo grelhado",
  },
  {
    id: 1005,
    name: "Brasa Gorgonzola",
    description:
      "Pão brioche, salada, blend de 140 g, queijo gorgonzola, bacon, cebola caramelizada, crispy ou cebola roxa e molho da casa.",
    price: 28,
    category: "artesanais",
    image: baconBurgerImage,
    imageAlt: "Hambúrguer artesanal com queijo e bacon",
  },
  {
    id: 1006,
    name: "Brasa Costela",
    description:
      "Pão brioche, salada, blend de 140 g, costela desfiada ao molho barbecue, queijo coalho, cebola caramelizada, crispy ou cebola roxa e molho da casa.",
    price: 32,
    category: "artesanais",
    image: burgerImage,
    imageAlt: "Hambúrguer artesanal com molho barbecue",
  },
  {
    id: 1101,
    name: "Brasa Simples",
    description: "Pão, salada, molho da casa, hambúrguer, ovo, queijo e presunto.",
    price: 8,
    category: "simples",
    image: burgerImage,
    imageAlt: "Hambúrguer clássico com queijo",
  },
  {
    id: 1102,
    name: "Bacon Simples",
    description:
      "Pão, salada, molho da casa, hambúrguer, ovo, bacon, queijo, presunto e cheddar cremoso.",
    price: 13,
    category: "simples",
    image: baconBurgerImage,
    imageAlt: "Hambúrguer clássico com bacon",
  },
  {
    id: 1103,
    name: "Brasa Calabresa",
    description:
      "Pão, salada, molho da casa, hambúrguer, ovo, calabresa, queijo, presunto e cebola roxa.",
    price: 13,
    category: "simples",
    image: burgerImage,
    imageAlt: "Hambúrguer clássico artesanal",
  },
  {
    id: 1104,
    name: "Brasa Frango",
    description: "Pão, salada, molho da casa, ovo, queijo e presunto.",
    price: 13,
    category: "simples",
    image: burgerImage,
    imageAlt: "Sanduíche de frango com queijo",
  },
  {
    id: 1201,
    name: "Batata frita M",
    description: "Porção média de batatas fritas crocantes.",
    price: 10,
    category: "porcoes",
    image: friesImage,
    imageAlt: "Porção de batatas fritas douradas",
  },
  {
    id: 1202,
    name: "Batata frita G",
    description: "Porção grande de batatas fritas crocantes.",
    price: 15,
    category: "porcoes",
    image: friesImage,
    imageAlt: "Porção grande de batatas fritas douradas",
  },
  {
    id: 1203,
    name: "Batata com cheddar",
    description: "Batatas fritas com cheddar cremoso.",
    price: 18,
    category: "porcoes",
    image: friesImage,
    imageAlt: "Batatas fritas servidas com cheddar",
  },
  {
    id: 1204,
    name: "Batata com cheddar e bacon",
    description: "Batatas fritas com cheddar cremoso e bacon.",
    price: 20,
    category: "porcoes",
    image: friesImage,
    imageAlt: "Batatas fritas com cheddar e bacon",
  },
  {
    id: 1301,
    name: "Pastel de Queijo",
    description: "Pastel crocante recheado com queijo.",
    price: 12,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1302,
    name: "Pastel de Pizza",
    description: "Pastel com recheio de pizza.",
    price: 12,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1303,
    name: "Pastel de Calabresa",
    description: "Pastel recheado com calabresa.",
    price: 13,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1304,
    name: "Pastel de Frango",
    description: "Pastel recheado com frango.",
    price: 13,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1305,
    name: "Pastel Fran Bacon",
    description: "Pastel recheado com frango e bacon.",
    price: 15,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1306,
    name: "Pastel Cartola",
    description: "Pastel Cartola.",
    price: 17,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1307,
    name: "Pastel de Carne de Sol",
    description: "Pastel recheado com carne de sol.",
    price: 14,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1308,
    name: "Pastel de Costela",
    description: "Pastel recheado com costela.",
    price: 17,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1309,
    name: "Pastel Tudão",
    description: "Pastel Tudão.",
    price: 20,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel dourado e crocante",
  },
  {
    id: 1310,
    name: "Pastel de Chocolate",
    description: "Pastel doce recheado com chocolate.",
    price: 13,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel doce dourado",
  },
  {
    id: 1311,
    name: "Pastel de Chocolate com M&M",
    description: "Pastel doce de chocolate com M&M.",
    price: 14,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel doce dourado",
  },
  {
    id: 1312,
    name: "Pastel de Churros",
    description: "Pastel doce de churros.",
    price: 14,
    category: "pasteis",
    image: pastelImage,
    imageAlt: "Pastel doce dourado",
  },
  {
    id: 1401,
    name: "Refrigerante lata",
    description: "Lata gelada.",
    price: 6,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Bebida gelada servida com gelo",
  },
  {
    id: 1402,
    name: "Refrigerante 1 litro (Pepsi ou Guaraná)",
    description: "Pepsi ou Guaraná.",
    price: 10,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Bebida gelada servida com gelo",
  },
  {
    id: 1403,
    name: "Coca-Cola 1 litro",
    description: "Garrafa de 1 litro.",
    price: 12,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Bebida gelada servida com gelo",
  },
  {
    id: 1404,
    name: "Cerveja Long Neck",
    description: "Long Neck gelada.",
    price: 10,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Bebida gelada",
  },
  {
    id: 1405,
    name: "Água mineral sem gás",
    description: "Água mineral.",
    price: 3,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Água gelada",
  },
  {
    id: 1406,
    name: "Água mineral com gás",
    description: "Água mineral com gás.",
    price: 4,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Água mineral com gás",
  },
  {
    id: 1407,
    name: "H2O",
    description: "H2O gelada.",
    price: 8,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Bebida gelada",
  },
  {
    id: 1408,
    name: "Sucos",
    description: "Consulte os sabores e a disponibilidade pelo WhatsApp.",
    price: null,
    category: "bebidas",
    image: drinksImage,
    imageAlt: "Suco servido gelado",
  },
  {
    id: 1501,
    name: "Milk Shake 400 ml",
    description: "Sabores: morango, chocolate, creme e Ovomaltine.",
    price: 15,
    category: "milk-shake",
    image: milkshakeImage,
    imageAlt: "Milk shake cremoso servido gelado",
  },
  acaiProduct,
];

export const viraCombo = {
  id: 1601,
  name: "Vira Combo",
  description:
    "Qualquer hambúrguer + R$ 13,00. Oferta demonstrativa; acompanhamentos não especificados.",
  price: 13,
  image: burgerImage,
  imageAlt: "Hambúrguer artesanal para acompanhar a oferta Vira Combo",
};
