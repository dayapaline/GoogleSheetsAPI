const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Google Sheets API",
            version: "1.0.0",
            description: "API para usar Google Sheets como banco de dados",
        },
        servers: [
            {
                url: "http://localhost:3000",
            },
        ],
    },
    apis: ["./src/routes/*.js"], // onde estão os comentários swagger
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;