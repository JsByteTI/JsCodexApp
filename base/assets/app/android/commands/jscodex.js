"use strict";const{t:r}=require("../../src/i18n");require("../../src/cli").main(process.argv.slice(2)).then(()=>process.stdin.unref?.(),e=>{console.error(r`Erro: ${e.message}`),process.exitCode=1});
