const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./uiKit-DwVjY24a.js","./client-BWMRZ2A5.js","../assets/client.css","./index-BI_3zg60.js","./api-B-GsO6A3.js","./Table-DTi7ltWQ.js","./useBreakpoint-Bg4ikNh1.js","./index-DGruVG5r.js","./index-RYd19mpS.js","./index-CCr_qUGR.js","./index-DtaK1n3q.js","./index-DPBlurF5.js","./lookups-DDNN6qCJ.js","./index-CM2M8dCY.js","./SettingsPanel-C71lRQ9w.js","./registry-Cs5PTTmS.js","./index-CEhkuBvl.js","./index-ilCn0rNq.js","./index-CjnHDT4I.js","./index-Cu52Tzlv.js","./index-D5ruxSxb.js","./Timeline-CQUA0H6_.js","./index-BwMCRuJF.js","./index-D4h4xRh0.js","./index-9_4iA7-D.js","./progress-DORR4x8Z.js","./index-9pFdJPsM.js","./sprintf-DmNrJSYG.js","./UserSearch-D6a2FE1Y.js","./format-BWj7CE-w.js"])))=>i.map(i=>d[i]);
import { aN as createRoot, de as jsxRuntimeExports } from "./client-BWMRZ2A5.js";
const scriptRel = "modulepreload";
const assetsURL = function(dep, importerUrl) {
  return new URL(dep, importerUrl).href;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    const links = document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = (cspNonceMeta == null ? void 0 : cspNonceMeta.nonce) || (cspNonceMeta == null ? void 0 : cspNonceMeta.getAttribute("nonce"));
    promise = Promise.allSettled(
      deps.map((dep) => {
        dep = assetsURL(dep, importerUrl);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        const isBaseRelative = !!importerUrl;
        if (isBaseRelative) {
          for (let i = links.length - 1; i >= 0; i--) {
            const link2 = links[i];
            if (link2.href === dep && (!isCss || link2.rel === "stylesheet")) {
              return;
            }
          }
        } else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
function boot(Screen) {
  const start = () => createRoot(document.getElementById("memberglut-root")).render(/* @__PURE__ */ jsxRuntimeExports.jsx(Screen, {}));
  const reg = window.memberglutAdmin || {};
  if (reg.needsKit) {
    __vitePreload(() => import("./uiKit-DwVjY24a.js").then((n) => n.u), true ? __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]) : void 0, import.meta.url).then((m) => {
      m.expose();
      start();
    }).catch(start);
  } else {
    start();
  }
}
export {
  boot as b
};
