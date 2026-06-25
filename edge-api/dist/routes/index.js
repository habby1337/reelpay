"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const film_routes_1 = __importDefault(require("./film.routes"));
exports.routes = (0, express_1.Router)();
exports.routes.use('/films', film_routes_1.default);
