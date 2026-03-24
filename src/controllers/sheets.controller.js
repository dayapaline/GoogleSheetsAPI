const sheetsService = require("../services/googleSheets.service");

class SheetsController {
    async getAll(req, res) {
        try {
            const { sheetName } = req.query;

            const data = await sheetsService.getAll(sheetName);

            return res.status(200).json({
                success: true,
                total: data.length,
                data,
            });
        } catch (error) {
            console.error("Erro ao buscar dados:", error.message);

            return res.status(500).json({
                success: false,
                message: "Erro ao buscar dados da planilha.",
                error: error.message,
            });
        }
    }

    async createOne(req, res) {
        try {
            const { sheetName } = req.query;
            const payload = req.body;

            const result = await sheetsService.insertObject(payload, sheetName);

            return res.status(201).json({
                success: true,
                message: "Registro salvo com sucesso.",
                updates: result.updates || null,
                tableRange: result.tableRange || null,
            });
        } catch (error) {
            console.error("Erro ao salvar registro:", error.message);

            return res.status(400).json({
                success: false,
                message: "Erro ao salvar registro.",
                error: error.message,
            });
        }
    }

    async createMany(req, res) {
        try {
            const { sheetName } = req.query;
            const payload = req.body;

            const result = await sheetsService.insertMany(payload, sheetName);

            return res.status(201).json({
                success: true,
                message: "Registros salvos com sucesso.",
                updates: result.updates || null,
                tableRange: result.tableRange || null,
            });
        } catch (error) {
            console.error("Erro ao salvar registros:", error.message);

            return res.status(400).json({
                success: false,
                message: "Erro ao salvar registros.",
                error: error.message,
            });
        }
    }
}

module.exports = new SheetsController();