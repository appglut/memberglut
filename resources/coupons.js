import { ag as __, de as jsxRuntimeExports, P as Page, b as App, du as reactExports, u as FontAwesomeIcon, bl as faCopy, bS as faPenToSquare, cg as faTrashCan, a8 as StatusBadge, O as PageHeader, V as React, d as Button, bw as faFileImport, bU as faPlus, t as Drawer, cj as faWandMagicSparkles } from "./chunks/client-BWMRZ2A5.js";
import { s as sprintf } from "./chunks/sprintf-DmNrJSYG.js";
import { a as planById, d as dayjs, L, b as planOptions } from "./chunks/lookups-DDNN6qCJ.js";
import { a5 as getCoupons, A as deleteCoupon, ax as importCoupons, R as Radio, S as Select, aP as saveCoupon } from "./chunks/api-B-GsO6A3.js";
import { m as money, d as date } from "./chunks/format-BWj7CE-w.js";
import { t as toolbarFor, s as sectionsFor } from "./chunks/registry-Cs5PTTmS.js";
import { F as FieldControl } from "./chunks/SettingsPanel-C71lRQ9w.js";
import { P as Popconfirm } from "./chunks/index-9_4iA7-D.js";
import { T as Tag } from "./chunks/index-D5ruxSxb.js";
import { P as Progress } from "./chunks/progress-DORR4x8Z.js";
import { U as Upload } from "./chunks/index-9pFdJPsM.js";
import { F as ForwardTable } from "./chunks/Table-DTi7ltWQ.js";
import { F as Form } from "./chunks/index-BwMCRuJF.js";
import { I as Input } from "./chunks/index-CEhkuBvl.js";
import { T as TypedInputNumber } from "./chunks/index-CjnHDT4I.js";
import { D as DatePicker } from "./chunks/index-DPBlurF5.js";
import { S as Switch } from "./chunks/index-Cu52Tzlv.js";
import { b as boot } from "./chunks/boot-b95n_mLs.js";
import "./chunks/index-CM2M8dCY.js";
import "./chunks/index-DtaK1n3q.js";
import "./chunks/index-ilCn0rNq.js";
import "./chunks/useBreakpoint-Bg4ikNh1.js";
import "./chunks/index-DGruVG5r.js";
function ExtraField({ f, value, onChange }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(FieldControl, { f, value, onChange, values: {} });
}
const STATUS = { active: __("Active", "memberglut"), scheduled: __("Scheduled", "memberglut"), expired: __("Expired", "memberglut"), inactive: __("Inactive", "memberglut") };
function CouponDrawer({ coupon, onClose, onSave }) {
  const [form] = Form.useForm();
  const type = Form.useWatch("type", form);
  reactExports.useEffect(() => {
    if (coupon && coupon.id) form.setFieldsValue({ ...coupon, starts: coupon.starts ? dayjs(coupon.starts) : null, expires: coupon.expires ? dayjs(coupon.expires) : null });
  }, [coupon]);
  const gen = () => form.setFieldValue("code", Math.random().toString(36).slice(2, 10).toUpperCase());
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Drawer,
    {
      open: !!coupon,
      onClose,
      width: 520,
      title: (coupon == null ? void 0 : coupon.id) ? sprintf(__("Edit coupon %s", "memberglut"), coupon.code) : __("New coupon", "memberglut"),
      destroyOnClose: true,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { textAlign: "right" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: onClose, style: { marginRight: 8 }, children: __("Cancel", "memberglut") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "primary", onClick: async () => onSave(await form.validateFields(), form), children: __("Save coupon", "memberglut") })
      ] }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Form, { form, layout: "vertical", requiredMark: false, initialValues: { type: "percent", amount: 10, plans: [], max_uses: 0, per_user: 1, new_users_only: false, recurring: false, enabled: true }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { label: __("Code", "memberglut"), required: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", gap: 8 }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "code", noStyle: true, rules: [{ required: true, message: __("Enter a code.", "memberglut") }], children: /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { style: { textTransform: "uppercase" }, placeholder: "WELCOME20" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faWandMagicSparkles }), onClick: gen, children: __("Generate", "memberglut") })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-form-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "type", label: __("Discount", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Radio.Group, { optionType: "button", buttonStyle: "solid", options: [{ value: "percent", label: "%" }, { value: "fixed", label: __("Amount", "memberglut") }] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "amount", label: type === "percent" ? __("Percent off", "memberglut") : __("Amount off", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypedInputNumber, { min: 0, max: type === "percent" ? 100 : void 0, addonAfter: type === "percent" ? "%" : void 0, addonBefore: type === "fixed" ? L.currency.symbol : void 0, style: { width: "100%" } }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "plans", label: __("Plans", "memberglut"), extra: __("Empty = every paid plan.", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Select, { mode: "multiple", options: planOptions((p) => p.type === "paid"), placeholder: __("All paid plans", "memberglut") }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "recurring", label: __("For subscriptions, apply to", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Radio.Group, { options: [{ value: false, label: __("The first payment only", "memberglut") }, { value: true, label: __("Every payment", "memberglut") }] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-form-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "starts", label: __("Starts", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(DatePicker, { style: { width: "100%" } }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "expires", label: __("Expires", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(DatePicker, { style: { width: "100%" } }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "max_uses", label: __("Total uses", "memberglut"), extra: __("0 = unlimited", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypedInputNumber, { min: 0, style: { width: "100%" } }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "per_user", label: __("Uses per member", "memberglut"), extra: __("0 = unlimited", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypedInputNumber, { min: 0, style: { width: "100%" } }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "new_users_only", valuePropName: "checked", label: __("New customers only", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: "enabled", valuePropName: "checked", label: __("Enabled", "memberglut"), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, {}) }),
        sectionsFor("coupon").map((sec) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-drawer-section", children: [
          sec.title && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-fs-subhead", children: sec.title }),
          (sec.fields || []).map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(Form.Item, { name: f.key, label: f.label, extra: f.tip, children: /* @__PURE__ */ jsxRuntimeExports.jsx(ExtraField, { f }) }, f.key))
        ] }, sec.key))
      ] })
    }
  );
}
function Coupons() {
  const { message } = App.useApp();
  const [rows, setRows] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [editing, setEditing] = reactExports.useState(null);
  const load = () => getCoupons().then(setRows).catch((e) => message.error(e.message)).finally(() => setLoading(false));
  reactExports.useEffect(() => {
    load();
  }, []);
  const save = async (v, form) => {
    try {
      const c = await saveCoupon({ id: editing.id, ...v, code: v.code.toUpperCase(), starts: v.starts ? v.starts.format("YYYY-MM-DD") : "", expires: v.expires ? v.expires.format("YYYY-MM-DD") : "" });
      setRows(editing.id ? rows.map((r) => r.id === c.id ? c : r) : [c, ...rows]);
      setEditing(null);
      message.success(__("Coupon saved.", "memberglut"));
    } catch (e) {
      form.setFields(Object.entries(e.fields || {}).map(([name, err]) => ({ name, errors: [err] })));
      message.error(e.message);
    }
  };
  const remove = (id) => deleteCoupon(id).then(() => {
    setRows((rs) => rs.filter((x) => x.id !== id));
    message.success(__("Coupon deleted.", "memberglut"));
  }).catch((e) => message.error(e.message));
  const importCsv = (file) => {
    file.text().then((csv) => importCoupons(csv)).then((r) => {
      setRows(r.coupons);
      message.success(sprintf(__("%1$d created, %2$d updated.", "memberglut"), r.created || 0, r.updated || 0));
      (r.errors || []).slice(0, 3).forEach((er) => message.warning(er));
    }).catch((e) => message.error(e.message));
    return false;
  };
  const columns = [
    {
      title: __("Code", "memberglut"),
      dataIndex: "code",
      render: (v, r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mg-coupon-code", onClick: () => {
          var _a;
          (_a = navigator.clipboard) == null ? void 0 : _a.writeText(v);
          message.success(__("Code copied.", "memberglut"));
        }, children: [
          v,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faCopy })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-row-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { onClick: () => setEditing(r), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faPenToSquare }),
            " ",
            __("Edit", "memberglut")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-action-sep", children: "|" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Popconfirm, { title: __("Delete this coupon?", "memberglut"), okButtonProps: { danger: true }, onConfirm: () => remove(r.id), children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "mg-action-delete", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faTrashCan }),
            " ",
            __("Delete", "memberglut")
          ] }) })
        ] })
      ] })
    },
    { title: __("Discount", "memberglut"), render: (v, r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: r.type === "percent" ? `${r.amount}%` : money(r.amount) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-muted", children: r.recurring ? __("every payment", "memberglut") : __("first payment", "memberglut") })
    ] }) },
    { title: __("Plans", "memberglut"), dataIndex: "plans", render: (v) => v.length ? v.map((id) => {
      var _a;
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { bordered: false, children: ((_a = planById(id)) == null ? void 0 : _a.name) || `#${id}` }, id);
    }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-muted", children: __("All paid plans", "memberglut") }) },
    { title: __("Used", "memberglut"), render: (v, r) => r.max_uses ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { width: 140 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Progress, { percent: r.uses / r.max_uses * 100, size: "small", format: () => `${r.uses}/${r.max_uses}`, strokeColor: "#e94560" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      r.uses,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-muted", children: "/ ∞" })
    ] }) },
    { title: __("Valid", "memberglut"), render: (v, r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mg-muted", children: [
      r.starts ? date(r.starts) : __("Now", "memberglut"),
      " → ",
      r.expires ? date(r.expires) : __("No end", "memberglut"),
      r.new_users_only && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        __("New customers only", "memberglut")
      ] })
    ] }) },
    { title: __("Status", "memberglut"), dataIndex: "status", render: (v) => /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { status: v, label: STATUS[v] }) }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PageHeader,
      {
        title: __("Coupons", "memberglut"),
        subtitle: __("Discount codes for checkout: percent or fixed, per plan, with dates and usage limits.", "memberglut"),
        actions: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          toolbarFor("coupons").map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: t.render({ reload: load, rows }) }, t.key)),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { accept: ".csv", showUploadList: false, beforeUpload: importCsv, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "large", icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faFileImport }), children: __("Import CSV", "memberglut") }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "large", type: "primary", icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faPlus }), onClick: () => setEditing({}), children: __("New coupon", "memberglut") })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ForwardTable, { rowKey: "id", loading, columns, dataSource: rows, pagination: false }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CouponDrawer, { coupon: editing, onClose: () => setEditing(null), onSave: save })
  ] });
}
function CouponsPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Page, { active: "payments", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Coupons, {}) });
}
boot(CouponsPage);
