
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));


if (!fs.existsSync("./uploads")) fs.mkdirSync("./uploads");


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});


const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const tipos = ["image/jpeg", "image/png", "image/jpg"];
    if (tipos.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Arquivo inválido (apenas imagens)"));
    }
  },
});

let estoqueRoupas = [];


app.get("/", (req, res) => {
  res.json({ mensagem: "API de roupas funcionando 👕" });
});


app.post("/api/roupas", upload.single("foto-roupa"), (req, res) => {
  try {
    const { descricao, tipo, estado } = req.body;

    // validação
    if (!descricao || !tipo || !estado) {
      return res.status(400).json({ erro: "Preencha todos os campos" });
    }

    const destino =
      estado === "rasgado" || estado === "manchado"
        ? "reciclagem"
        : "doacao";

    const novaPeca = {
      id: Date.now(),
      descricao,
      tipo,
      estado,
      destino,
      fotoUrl: req.file
        ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
        : null,
    };

    estoqueRoupas.push(novaPeca);

    console.log(`[TRIAGEM] Item: ${descricao} -> Destino: ${destino}`);

    res.status(201).json(novaPeca);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});


app.get("/api/roupas", (req, res) => {
  res.json(estoqueRoupas);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Back-end rodando em http://localhost:${PORT}`);
});
