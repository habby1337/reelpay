"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const routes_1 = require("./routes");
const openapi_1 = require("./openapi");
const express_api_reference_1 = require("@scalar/express-api-reference");
exports.app = (0, express_1.default)();
exports.app.get('/api/openapi.json', (_req, res) => {
    res.json(openapi_1.openApiDocument);
});
exports.app.use('/api/docs', (0, express_api_reference_1.apiReference)({
    spec: {
        content: openapi_1.openApiDocument,
    },
}));
exports.app.use(express_1.default.json());
exports.app.use('/api', routes_1.routes);
