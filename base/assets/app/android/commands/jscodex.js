"use strict";require("../../src/cli").main(process.argv.slice(2)).then(()=>process.stdin.unref?.(),e=>{console.error(`Erro: ${e.message}`),process.exitCode=1});
