const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./uiKit-Cl9eZYen.js","./client-CXQCJcAM.js","../assets/client.css","./index-CMB2nnls.js","./api-D3pCcIhq.js","./Table-8QKZiRaM.js","./useBreakpoint-Ck_jmB6E.js","./index-D8lQN59U.js","./index-RRwJoPgz.js","./index-cC6ag994.js","./index-CEzeyhZe.js","./index-CJsbyNxj.js","./lookups-D33jbRfC.js","./index-Cw5hvG0g.js","./SettingsPanel-Deg-9sZL.js","./registry-Cs5PTTmS.js","./index-BdEI9yZI.js","./index-B1DDnouv.js","./index--DGdBh8_.js","./index-wb_oYAmD.js","./index-DaSLHpbg.js","./Timeline-evWjAVZ5.js","./index-BsytWfIB.js","./index-DbJIp47U.js","./index-lfKf6Wlr.js","./progress-D47F8DsY.js","./index-IIGDDmda.js","./sprintf-DmNrJSYG.js","./UserSearch-C_q6-mTo.js","./format-CWCzI5Gp.js"])))=>i.map(i=>d[i]);
import { aN as createRoot, dn as jsxRuntimeExports } from "./client-CXQCJcAM.js";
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
    __vitePreload(() => import("./uiKit-Cl9eZYen.js").then((n) => n.u), true ? __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]) : void 0, import.meta.url).then((m) => {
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
