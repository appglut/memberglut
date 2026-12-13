import { aN as createRoot, de as jsxRuntimeExports, P as Page, ag as __ } from "./chunks/client-BWMRZ2A5.js";
import { e as expose, R as Result } from "./chunks/uiKit-DwVjY24a.js";
import "./chunks/index-BI_3zg60.js";
import "./chunks/api-B-GsO6A3.js";
import "./chunks/Table-DTi7ltWQ.js";
import "./chunks/useBreakpoint-Bg4ikNh1.js";
import "./chunks/index-DGruVG5r.js";
import "./chunks/index-RYd19mpS.js";
import "./chunks/index-CCr_qUGR.js";
import "./chunks/index-DtaK1n3q.js";
import "./chunks/index-DPBlurF5.js";
import "./chunks/lookups-DDNN6qCJ.js";
import "./chunks/index-CM2M8dCY.js";
import "./chunks/SettingsPanel-C71lRQ9w.js";
import "./chunks/registry-Cs5PTTmS.js";
import "./chunks/index-CEhkuBvl.js";
import "./chunks/index-ilCn0rNq.js";
import "./chunks/index-CjnHDT4I.js";
import "./chunks/index-Cu52Tzlv.js";
import "./chunks/index-D5ruxSxb.js";
import "./chunks/Timeline-CQUA0H6_.js";
import "./chunks/index-BwMCRuJF.js";
import "./chunks/index-D4h4xRh0.js";
import "./chunks/index-9_4iA7-D.js";
import "./chunks/progress-DORR4x8Z.js";
import "./chunks/index-9pFdJPsM.js";
import "./chunks/sprintf-DmNrJSYG.js";
import "./chunks/UserSearch-D6a2FE1Y.js";
import "./chunks/format-BWj7CE-w.js";
expose();
const admin = typeof memberglut_admin !== "undefined" ? memberglut_admin : {};
const key = admin.screen || "";
const def = ((window.memberglutAdmin || {}).screens || {})[key];
function Missing() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Result,
    {
      status: "warning",
      title: __("This screen could not be loaded", "memberglut"),
      subTitle: __("The add-on that provides it is not active or its script did not load. Reload the page or reactivate the add-on.", "memberglut")
    }
  );
}
const Screen = def && def.component ? def.component : Missing;
createRoot(document.getElementById("memberglut-root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(Page, { active: def && def.active ? def.active : "", wide: !!(def && def.wide), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Screen, {}) })
);
