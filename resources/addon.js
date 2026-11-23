import { aN as createRoot, dn as jsxRuntimeExports, P as Page, ag as __ } from "./chunks/client-CXQCJcAM.js";
import { e as expose, R as Result } from "./chunks/uiKit-Cl9eZYen.js";
import "./chunks/index-CMB2nnls.js";
import "./chunks/api-D3pCcIhq.js";
import "./chunks/Table-8QKZiRaM.js";
import "./chunks/useBreakpoint-Ck_jmB6E.js";
import "./chunks/index-D8lQN59U.js";
import "./chunks/index-RRwJoPgz.js";
import "./chunks/index-cC6ag994.js";
import "./chunks/index-CEzeyhZe.js";
import "./chunks/index-CJsbyNxj.js";
import "./chunks/lookups-D33jbRfC.js";
import "./chunks/index-Cw5hvG0g.js";
import "./chunks/SettingsPanel-Deg-9sZL.js";
import "./chunks/registry-Cs5PTTmS.js";
import "./chunks/index-BdEI9yZI.js";
import "./chunks/index-B1DDnouv.js";
import "./chunks/index--DGdBh8_.js";
import "./chunks/index-wb_oYAmD.js";
import "./chunks/index-DaSLHpbg.js";
import "./chunks/Timeline-evWjAVZ5.js";
import "./chunks/index-BsytWfIB.js";
import "./chunks/index-DbJIp47U.js";
import "./chunks/index-lfKf6Wlr.js";
import "./chunks/progress-D47F8DsY.js";
import "./chunks/index-IIGDDmda.js";
import "./chunks/sprintf-DmNrJSYG.js";
import "./chunks/UserSearch-C_q6-mTo.js";
import "./chunks/format-CWCzI5Gp.js";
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
