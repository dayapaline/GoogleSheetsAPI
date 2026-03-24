const { google } = require("googleapis");

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

class GoogleSheetsService {
    constructor() {
        this.spreadsheetId = process.env.SPREADSHEET_ID;
        this.defaultSheetName = process.env.DEFAULT_SHEET_NAME || "Dados";
    }

    async getAuthClient() {
        const auth = new google.auth.GoogleAuth({
            keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
            scopes: SCOPES,
        });

        return auth.getClient();
    }

    async getSheetsApi() {
        const authClient = await this.getAuthClient();

        return google.sheets({
            version: "v4",
            auth: authClient,
        });
    }

    async getSpreadsheetMeta() {
        const sheets = await this.getSheetsApi();

        const response = await sheets.spreadsheets.get({
            spreadsheetId: this.spreadsheetId,
        });

        return response.data;
    }

    async sheetExists(sheetName = this.defaultSheetName) {
        const spreadsheet = await this.getSpreadsheetMeta();
        const sheet = spreadsheet.sheets?.find(
            (item) => item.properties?.title === sheetName
        );

        return !!sheet;
    }

    async createSheet(sheetName = this.defaultSheetName) {
        const sheets = await this.getSheetsApi();

        await sheets.spreadsheets.batchUpdate({
            spreadsheetId: this.spreadsheetId,
            requestBody: {
                requests: [
                    {
                        addSheet: {
                            properties: {
                                title: sheetName,
                            },
                        },
                    },
                ],
            },
        });
    }

    async ensureSheetExists(sheetName = this.defaultSheetName) {
        const exists = await this.sheetExists(sheetName);

        if (!exists) {
            await this.createSheet(sheetName);
        }
    }

    async getRows(sheetName = this.defaultSheetName) {
        await this.ensureSheetExists(sheetName);

        const sheets = await this.getSheetsApi();

        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: this.spreadsheetId,
            range: `${sheetName}!A:Z`,
        });

        return response.data.values || [];
    }

    mapRowsToJson(rows) {
        if (!rows.length) return [];

        const [headers, ...dataRows] = rows;

        return dataRows.map((row) => {
            const obj = {};

            headers.forEach((header, index) => {
                obj[header] = row[index] ?? "";
            });

            return obj;
        });
    }

    async getAll(sheetName = this.defaultSheetName) {
        const rows = await this.getRows(sheetName);
        return this.mapRowsToJson(rows);
    }

    async ensureHeaders(sheetName = this.defaultSheetName, headers = []) {
        if (!headers.length) {
            throw new Error("Headers são obrigatórios para inicializar a planilha.");
        }

        await this.ensureSheetExists(sheetName);

        const rows = await this.getRows(sheetName);

        if (rows.length === 0) {
            const sheets = await this.getSheetsApi();

            await sheets.spreadsheets.values.update({
                spreadsheetId: this.spreadsheetId,
                range: `${sheetName}!A1`,
                valueInputOption: "RAW",
                requestBody: {
                    values: [headers],
                },
            });

            return headers;
        }

        return rows[0];
    }

    async insertObject(data, sheetName = this.defaultSheetName) {
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("O corpo da requisição deve ser um objeto JSON válido.");
        }

        const headers = Object.keys(data);

        if (headers.length === 0) {
            throw new Error("O objeto enviado está vazio.");
        }

        const currentHeaders = await this.ensureHeaders(sheetName, headers);

        const rowValues = currentHeaders.map((header) => data[header] ?? "");

        const sheets = await this.getSheetsApi();

        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: this.spreadsheetId,
            range: `${sheetName}!A:Z`,
            valueInputOption: "USER_ENTERED",
            insertDataOption: "INSERT_ROWS",
            requestBody: {
                values: [rowValues],
            },
        });

        return response.data;
    }

    async insertMany(dataList, sheetName = this.defaultSheetName) {
        if (!Array.isArray(dataList) || dataList.length === 0) {
            throw new Error("Envie um array de objetos para inserção em lote.");
        }

        const first = dataList[0];

        if (!first || typeof first !== "object" || Array.isArray(first)) {
            throw new Error("Cada item do array deve ser um objeto JSON válido.");
        }

        const headers = Object.keys(first);
        const currentHeaders = await this.ensureHeaders(sheetName, headers);

        const values = dataList.map((item) =>
            currentHeaders.map((header) => item[header] ?? "")
        );

        const sheets = await this.getSheetsApi();

        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: this.spreadsheetId,
            range: `${sheetName}!A:Z`,
            valueInputOption: "USER_ENTERED",
            insertDataOption: "INSERT_ROWS",
            requestBody: {
                values,
            },
        });

        return response.data;
    }
}

module.exports = new GoogleSheetsService();