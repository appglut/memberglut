import { ag as __, de as jsxRuntimeExports, P as Page, b as App, du as reactExports, ds as queryArg, df as link, a8 as StatusBadge, O as PageHeader, d as Button, u as FontAwesomeIcon, cf as faTrash, a7 as StatCard, bs as faEnvelopeCircleCheck, ch as faTriangleExclamation, bK as faMagnifyingGlass } from "./chunks/client-BWMRZ2A5.js";
import { s as sprintf } from "./chunks/sprintf-DmNrJSYG.js";
import { ac as getMailLog, T as Tooltip, S as Select, u as clearMailLog } from "./chunks/api-B-GsO6A3.js";
import { a as dateTime } from "./chunks/format-BWj7CE-w.js";
import { L } from "./chunks/lookups-DDNN6qCJ.js";
import { P as Popconfirm } from "./chunks/index-9_4iA7-D.js";
import { I as Input } from "./chunks/index-CEhkuBvl.js";
import { D as DatePicker } from "./chunks/index-DPBlurF5.js";
import { F as ForwardTable } from "./chunks/Table-DTi7ltWQ.js";
import { b as boot } from "./chunks/boot-b95n_mLs.js";
import "./chunks/index-DtaK1n3q.js";
import "./chunks/useBreakpoint-Bg4ikNh1.js";
import "./chunks/index-DGruVG5r.js";
const STATUS = { sent: __("Sent", "memberglut"), failed: __("Failed", "memberglut") };
const canClear = L.can ? L.can.manage_settings !== false : true;
function MailLog() {
  const { message } = App.useApp();
  const [rows, setRows] = reactExports.useState([]);
  const [total, setTotal] = reactExports.useState(0);
  const [summary, setSummary] = reactExports.useState({ sent: 0, failed: 0 });
  const [emails, setEmails] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [status, setStatus] = reactExports.useState("");
  const [recipient, setRecipient] = reactExports.useState(null);
  const [emailKey, setEmailKey] = reactExports.useState(null);
  const [search, setSearch] = reactExports.useState("");
  const [query, setQuery] = reactExports.useState("");
  const [range, setRange] = reactExports.useState(null);
  const [page, setPage] = reactExports.useState(1);
  const [pageSize, setPageSize] = reactExports.useState(20);
  const user = queryArg("user") || "";
  const filters = {
    status,
    recipient: recipient || "",
    email_key: emailKey || "",
    search: query,
    user,
    from: range ? range[0].format("YYYY-MM-DD") : "",
    to: range ? range[1].format("YYYY-MM-DD") : ""
  };
  const load = reactExports.useCallback(() => {
    setLoading(true);
    getMailLog({ ...filters, page, per_page: pageSize }).then((r) => {
      setRows(r.items);
      setTotal(r.total);
      setSummary(r.summary);
      setEmails(r.emails || []);
    }).catch((e) => message.error(e.message)).finally(() => setLoading(false));
  }, [JSON.stringify(filters), page, pageSize]);
  reactExports.useEffect(load, [load]);
  reactExports.useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);
  const clear = () => clearMailLog().then(() => {
    message.success(__("The email log was cleared.", "memberglut"));
    setPage(1);
    load();
  }).catch((e) => message.error(e.message));
  const columns = [
    { title: __("Date", "memberglut"), dataIndex: "date", width: 170, render: dateTime },
    {
      title: __("Member", "memberglut"),
      dataIndex: "member",
      render: (v, r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        r.user_id && v ? /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: link("member_detail", { id: r.user_id }), children: v }) : "—",
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-muted", children: r.to })
      ] })
    },
    { title: __("Email", "memberglut"), dataIndex: "email", render: (v, r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      v,
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-muted", children: r.recipient === "admin" ? __("To the admin", "memberglut") : __("To the member", "memberglut") })
    ] }) },
    { title: __("Subject", "memberglut"), dataIndex: "subject" },
    {
      title: __("Status", "memberglut"),
      dataIndex: "status",
      width: 110,
      render: (v, r) => r.error ? /* @__PURE__ */ jsxRuntimeExports.jsx(Tooltip, { title: r.error, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { status: v, label: STATUS[v] || v }) }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { status: v, label: STATUS[v] || v })
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PageHeader,
      {
        title: __("Email Log", "memberglut"),
        subtitle: __("Every email MemberGlut sent, to whom, and whether it went out. Members see their own on My Account › Emails.", "memberglut"),
        actions: canClear && /* @__PURE__ */ jsxRuntimeExports.jsx(Popconfirm, { title: __("Delete the whole email log?", "memberglut"), okText: __("Delete", "memberglut"), okButtonProps: { danger: true }, onConfirm: clear, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "large", danger: true, icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faTrash }), children: __("Clear log", "memberglut") }) })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-stats-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faEnvelopeCircleCheck }), label: __("Sent", "memberglut"), value: summary.sent, trend: "up" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faTriangleExclamation }), label: __("Failed", "memberglut"), value: summary.failed, hint: summary.failed ? __("Check your mail settings or an SMTP plugin", "memberglut") : "", trend: "down" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-filter-tabs", children: [["", __("All", "memberglut"), summary.sent + summary.failed], ["sent", STATUS.sent, summary.sent], ["failed", STATUS.failed, summary.failed]].map(([k, l, n]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: `mg-filter-tab ${status === k ? "active" : ""}`, onClick: () => {
      setStatus(k);
      setPage(1);
    }, children: [
      l,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-filter-count", children: n })
    ] }, k || "all")) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-table-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-table-toolbar", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-table-toolbar-left", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { allowClear: true, prefix: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faMagnifyingGlass }), placeholder: __("Search subject or address…", "memberglut"), value: search, onChange: (e) => setSearch(e.target.value), style: { width: 300 } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Select, { allowClear: true, showSearch: true, optionFilterProp: "label", placeholder: __("All emails", "memberglut"), value: emailKey, onChange: (v) => {
          setEmailKey(v);
          setPage(1);
        }, options: emails, style: { width: 220 } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Select, { allowClear: true, placeholder: __("Members and admins", "memberglut"), value: recipient, onChange: (v) => {
          setRecipient(v);
          setPage(1);
        }, options: [{ value: "member", label: __("Sent to members", "memberglut") }, { value: "admin", label: __("Sent to admins", "memberglut") }], style: { width: 190 } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DatePicker.RangePicker, { value: range, onChange: (v) => {
          setRange(v);
          setPage(1);
        } })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        ForwardTable,
        {
          rowKey: "id",
          loading,
          columns,
          dataSource: rows,
          onChange: (pg) => {
            setPage(pg.current);
            setPageSize(pg.pageSize);
          },
          pagination: { current: page, pageSize, total, showSizeChanger: true, showTotal: (t) => sprintf(__("%d emails", "memberglut"), t) }
        }
      )
    ] })
  ] });
}
function MailLogPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Page, { active: "mail_log", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MailLog, {}) });
}
boot(MailLogPage);
