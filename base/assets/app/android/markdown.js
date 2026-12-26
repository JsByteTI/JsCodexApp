"use strict";function c(t){const o=[];let n=!1,s=[];const l=()=>{const e=n?s.join(`
`):s.join(`
`).trim();e&&o.push({code:n,text:n?e:i(e)}),s=[]};for(const e of t.split(`
`))/^\s*```/.test(e)?(l(),n=!n):s.push(e);return l(),o}function i(t){return t.replace(/^#{1,6}\s+/gm,"").replace(/\*\*(.+?)\*\*/g,"$1").replace(/`([^`\n]+)`/g,"$1").replace(/^(\s*)[-*]\s+/gm,"$1\u2022 ")}module.exports={blocks:c};
