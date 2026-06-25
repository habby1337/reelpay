"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("./instrumentation");
const app_1 = require("./app");
app_1.app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
