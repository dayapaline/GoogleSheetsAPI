const express = require("express");
const sheetsController = require("../controllers/sheets.controller");

const router = express.Router();

/**
 * @swagger
 * /api/sheets:
 *   get:
 *     summary: Buscar todos registros da planilha
 *     tags: [Sheets]
 *     parameters:
 *       - in: query
 *         name: sheetName
 *         schema:
 *           type: string
 *         description: Nome da aba da planilha
 *     responses:
 *       200:
 *         description: Lista de registros
 */
router.get("/", (req, res) => sheetsController.getAll(req, res));

/**
 * @swagger
 * /api/sheets:
 *   post:
 *     summary: Criar um registro
 *     tags: [Sheets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               nome: Day
 *               cargo: Frontend
 *               stack: React
 *     responses:
 *       201:
 *         description: Registro criado
 */
router.post("/", (req, res) => sheetsController.createOne(req, res));

/**
 * @swagger
 * /api/sheets/batch:
 *   post:
 *     summary: Criar múltiplos registros
 *     tags: [Sheets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             - nome: Day
 *               cargo: Frontend
 *               stack: React
 *             - nome: Ana
 *               cargo: Backend
 *               stack: Node
 *     responses:
 *       201:
 *         description: Registros criados
 */
router.post("/batch", (req, res) => sheetsController.createMany(req, res));

module.exports = router;