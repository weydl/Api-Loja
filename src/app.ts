import express from "express";
import fs from "fs/promises";
import path from "path";

const app = express();
const PORT = 3000;

// ===== INTERFACE =====
interface Produto {
  id: number;
  nome: string;
  preco: number;
  categoria: string;
  estoque: number;
  disponivel: boolean;
}

// ===== MIDDLEWARES =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.set("view engine", "ejs");
app.set("views", "./src/views");

// ===== CAMINHO JSON =====
const caminho = path.join(__dirname, "..", "dados", "produtos.json");

// ===== FUNÇÕES =====
async function carregarProdutos(): Promise<Produto[]> {
  try {
    const dados = await fs.readFile(caminho, "utf-8");
    return JSON.parse(dados);
  } catch {
    await fs.writeFile(caminho, "[]");
    return [];
  }
}

async function salvarProdutos(produtos: Produto[]) {
  await fs.writeFile(caminho, JSON.stringify(produtos, null, 2));
}

// ===== ROTAS =====

// listar
app.get("/produtos", async (req, res) => {
  const produtos = await carregarProdutos();
  res.json(produtos);
});

// criar
app.post("/produtos", async (req, res) => {
  const produtos = await carregarProdutos();

  const novo: Produto = {
    id: produtos.length + 1,
    nome: req.body.nome,
    preco: Number(req.body.preco),
    categoria: req.body.categoria,
    estoque: Number(req.body.estoque),
    disponivel: Number(req.body.estoque) > 0
  };

  produtos.push(novo);
  await salvarProdutos(produtos);

  res.json(novo);
});

// página lista
app.get("/pagina/produtos", async (req, res) => {
  const produtos = await carregarProdutos();
  res.render("produtos", { produtos });
});

// formulário
app.get("/pagina/cadastrar", (req, res) => {
  res.render("cadastrar");
});

// salvar formulário
app.post("/produtos/cadastrar", async (req, res) => {
  const produtos = await carregarProdutos();

  const novo: Produto = {
    id: produtos.length + 1,
    nome: req.body.nome,
    preco: Number(req.body.preco),
    categoria: req.body.categoria,
    estoque: Number(req.body.estoque),
    disponivel: Number(req.body.estoque) > 0
  };

  produtos.push(novo);
  await salvarProdutos(produtos);

  res.redirect("/pagina/produtos");
});

// servidor
app.listen(PORT, () => {
  console.log("Rodando em http://localhost:3000");
});