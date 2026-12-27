"use strict";const{spawn:L}=require("node:child_process"),d=require("node:fs"),h=require("node:os"),n=require("node:path"),{t:w}=require("../src/i18n"),{unpack:b}=require("./archive"),y=require("./screen"),E="aarch64-linux-android26",R=n.join(__dirname,"../build/cpp/sysroot.br"),x=n.join(__dirname,"../build/cpp/lib"),v=["algorithm","any","array","atomic","bitset","cassert","cctype","cerrno","cfloat","charconv","chrono","cinttypes","climits","cmath","complex","condition_variable","cstdarg","cstddef","cstdint","cstdio","cstdlib","cstring","ctime","deque","exception","filesystem","forward_list","fstream","functional","future","initializer_list","iomanip","ios","iostream","istream","iterator","limits","list","locale","map","memory","mutex","new","numeric","optional","ostream","queue","random","ratio","regex","set","sstream","stack","stdexcept","streambuf","string","string_view","thread","tuple","type_traits","typeindex","typeinfo","unordered_map","unordered_set","utility","valarray","variant","vector","numbers","ranges","span","concepts","bit","compare","format"],$=["-lSDL3","-lGLESv3","-lGLESv2","-lEGL","-landroid","-llog"],j=/^(-static|-static-libstdc\+\+|-static-libgcc|-pie|-no-pie|-fPIE|-fpie|-fno-pic|-fno-pie|-lstdc\+\+|-lstdc\+\+fs|-lgcc|-lgcc_s|-lpthread|-lrt)$/,C=/^(-c|-S|-E|-M|-MM|-fsyntax-only|--version|-###|--help|-dumpversion|-dumpmachine|-print-.*)$/;function _({archive:e=R,home:r=h.homedir()}={}){return b(e,n.join(r,"cpp"),t=>{t("include/c++/v1/bits/stdc++.h",`#pragma once
${v.map(i=>`#if __has_include(<${i}>)
#include <${i}>
#endif
`).join("")}`)})}function g(e,{cpp:r,sysroot:t,linker:i,system:c="/system/lib64",runtime:s=n.join(h.homedir(),"nodelibs"),bundled:p=u()}){const a=o=>["-isystem",n.join(t,o)],l=o=>n.join(t,"lib",o),S=[`--target=${E}`,`--driver-mode=${r?"g++":"gcc"}`,"-fPIC","-nostdinc",...r?a("include/c++/v1"):[],...a("clang/include"),...a("include/aarch64-linux-android"),...a("include"),"-Wno-unused-command-line-argument"],m=e.filter(o=>!j.test(o));if(m.every(o=>o.startsWith("-"))||m.some(o=>C.test(o)))return[...S,...m];const D=m.includes("-shared");return[...S,`--ld-path=${i}`,"-nostdlib","-shared","-Wl,-Bsymbolic",...D?[]:["-Wl,-z,defs","-Wl,--defsym=__programa=main"],l("crtbegin_so.o"),...m.filter(o=>o!=="-shared"),`-L${t}/lib`,`-L${c}`,`-L${s}`,`-L${p}`,"-Wl,--as-needed",...$,...r?["-lc++_shared"]:[],`-Wl,${l("libclang_rt.builtins.a")}`,`-Wl,${l("libunwind.a")}`,"-lm","-ldl","-lc",`-Wl,${l("crtend_so.o")}`]}const u=()=>n.dirname(d.realpathSync(process.execPath));function I(e,{cpp:r=!0,...t}={}){const i=_(),c=n.join(i,"ld.lld");d.rmSync(c,{force:!0}),d.symlinkSync(n.join(u(),"libjslld.so"),c);const s=L(n.join(u(),"libjsclang.so"),g(e,{cpp:r,sysroot:i,linker:c}),{stdio:"inherit",...t,env:{...process.env,LD_LIBRARY_PATH:[u(),x,process.env.LD_LIBRARY_PATH].filter(Boolean).join(":")}});return new Promise((p,a)=>{s.on("error",a),s.on("close",l=>p(l??1))})}function T(e,r){const t=(s,p)=>{d.rmSync(s,{force:!0}),d.symlinkSync(p,s)},i=n.join(__dirname,"commands");for(const s of["g++","gcc","c++","cc","clang++","clang"])t(n.join(e,s),r),t(n.join(i,`${s}.js`),"cpp.js");const c=n.join(u(),"libjscppexec.so");d.existsSync(c)&&(process.env.JSCODEX_CPP_RUN=n.join(u(),"libjscpprun.so"),process.env.JSCODEX_CPP_SCREEN=n.join(e,"abrir-tela"),t(process.env.JSCODEX_CPP_SCREEN,r),process.env.LD_PRELOAD=c,process.env.JSCODEX_NOTE=[process.env.JSCODEX_NOTE,f()].filter(Boolean).join(`
`))}function N(e){const r=i=>`'${i.replaceAll("'","'\\''")}'`,t=r(n.join(h.homedir(),"cpp-programa"));return`${/\.c$/i.test(e)?"gcc":"g++"} ${r(e)} -o ${t} && ${t}`}const O=e=>/\.(c|cc|cpp|cxx)$/i.test(e),k=({width:e,height:r})=>`#include <SDL3/SDL.h>
#include <SDL3/SDL_main.h>
int main(int argc, char *argv[]) {
  SDL_Window *window; SDL_Renderer *renderer;
  if (!SDL_Init(SDL_INIT_VIDEO) || !SDL_CreateWindowAndRenderer("Title", ${e}, ${r}, 0, &window, &renderer)) return 1;
  SDL_SetRenderVSync(renderer, 1);
  int w, h; float x = 300, y = 600; int score = 0; bool running = true;
  while (running) {
    SDL_GetRenderOutputSize(renderer, &w, &h);
    SDL_Event e;
    while (SDL_PollEvent(&e)) {
      if (e.type == SDL_EVENT_QUIT) running = false;
      if (e.type == SDL_EVENT_FINGER_DOWN || e.type == SDL_EVENT_FINGER_MOTION) { x = e.tfinger.x * w; y = e.tfinger.y * h; }
    }
    SDL_SetRenderDrawColor(renderer, 20, 20, 40, 255); SDL_RenderClear(renderer);
    SDL_FRect box = {x - 80, y - 80, 160, 160};
    SDL_SetRenderDrawColor(renderer, 80, 180, 255, 255); SDL_RenderFillRect(renderer, &box);
    SDL_SetRenderScale(renderer, 5, 5); SDL_RenderDebugTextFormat(renderer, 8, 8, "Score: %d", score); SDL_SetRenderScale(renderer, 1, 1);
    SDL_RenderPresent(renderer);
  }
  SDL_Quit();
  return 0;
}`,P=48;function f(){const e=y.room(P);return`C and C++ work on this device: compile with g++ or gcc (Clang, C++20), then run ./program. There is no apt; never ask the user to install a compiler. When the user asks for a game without naming a language, engine or the web, write it in C++ with SDL3 in one .cpp file and compile it; do not ask which language. If they name one, or the project already uses another, follow that. For windows, games and graphics use SDL3, not SDL2; g++ links it by itself. There is no SDL_image or SDL_ttf: draw text with SDL_RenderDebugTextFormat, which takes a printf format and whose font is 8 px and has only ASCII, enlarged with SDL_SetRenderScale. The window always fills the space below a title bar that shows its title and an X: ${e.width}x${e.height} px on this phone, but read the size with SDL_GetRenderOutputSize. Never draw your own close button. The input is touch, from 0 to 1. Only compile SDL programs; the user opens the window with the "${w("Executar")}" button and closes it with the X or Back.
Start SDL3 programs from this working example:
${k(e)}`}module.exports={argumentsFor:g,build:I,expose:T,isSource:O,note:f,prepare:_,runCommand:N};
