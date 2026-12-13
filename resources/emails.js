import { ag as __, de as jsxRuntimeExports, P as Page, b as App, du as reactExports, a6 as Skeleton, O as PageHeader, d as Button, df as link, u as FontAwesomeIcon, bA as faGear, by as faFloppyDisk, c2 as faShield, br as faEnvelope, bR as faPen, bK as faMagnifyingGlass, bQ as faPaperPlane, b$ as faRotateLeft } from "./chunks/client-BWMRZ2A5.js";
import { s as sprintf } from "./chunks/sprintf-DmNrJSYG.js";
import { d as SmartTags } from "./chunks/SettingsPanel-C71lRQ9w.js";
import { a6 as getEmails, aQ as saveEmails, aN as resetEmail, aK as previewEmail, b6 as testEmail } from "./chunks/api-B-GsO6A3.js";
import "./chunks/lookups-DDNN6qCJ.js";
import { S as Switch } from "./chunks/index-Cu52Tzlv.js";
import { T as Tag } from "./chunks/index-D5ruxSxb.js";
import { S as Segmented } from "./chunks/index-ilCn0rNq.js";
import { T as TypedInputNumber } from "./chunks/index-CjnHDT4I.js";
import { I as Input } from "./chunks/index-CEhkuBvl.js";
import { M as Modal } from "./chunks/index-D4h4xRh0.js";
import { b as boot } from "./chunks/boot-b95n_mLs.js";
import "./chunks/registry-Cs5PTTmS.js";
import "./chunks/index-CM2M8dCY.js";
import "./chunks/index-DtaK1n3q.js";
import "./chunks/index-DPBlurF5.js";
const GROUPS = [
  ["account", __("Account", "memberglut")],
  ["subscription", __("Subscription", "memberglut")],
  ["payment", __("Payment", "memberglut")],
  ["admin", __("To the admin", "memberglut")]
];
const REMINDERS = ["expiring_soon", "renewal_reminder", "trial_ending"];
function Preview({ email }) {
  const [data, setData] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      previewEmail(email.key, { subject: email.subject, heading: email.heading, body: email.body }).then((d) => {
        if (live) setData(d);
      }).catch((e) => {
        if (live) setError(e.message);
      });
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [email.key, email.subject, email.heading, email.body]);
  if (error) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-fs-note", children: error });
  if (!data) return /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { active: true, paragraph: { rows: 8 } });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-preview", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-meta", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: __("Subject:", "memberglut") }),
      " ",
      data.subject
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("iframe", { title: __("Email preview", "memberglut"), className: "mg-email-iframe", srcDoc: data.html, sandbox: "" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-muted", style: { marginTop: 8 }, children: __("Smart tags are filled with sample data (your account and a paid plan).", "memberglut") })
  ] });
}
function Emails() {
  const { message } = App.useApp();
  const [emails, setEmails] = reactExports.useState(null);
  const [tags, setTags] = reactExports.useState([]);
  const [current, setCurrent] = reactExports.useState("register");
  const [mode, setMode] = reactExports.useState("edit");
  const [dirty, setDirty] = reactExports.useState(false);
  const [saving, setSaving] = reactExports.useState(false);
  const [testOpen, setTestOpen] = reactExports.useState(false);
  const [testTo, setTestTo] = reactExports.useState("");
  const [sending, setSending] = reactExports.useState(false);
  const apply = (d) => {
    setEmails(d.emails);
    setTags(d.tags);
  };
  reactExports.useEffect(() => {
    getEmails().then(apply).catch((e) => message.error(e.message));
    const admin = typeof memberglut_admin !== "undefined" ? memberglut_admin : {};
    setTestTo(admin.user && admin.user.email || "");
  }, []);
  reactExports.useEffect(() => {
    const warn = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  if (!emails) return /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { active: true, paragraph: { rows: 12 } });
  const email = emails.find((e) => e.key === current) || emails[0];
  const set = (key, patch) => {
    setEmails(emails.map((e) => e.key === key ? { ...e, ...patch } : e));
    setDirty(true);
  };
  const save = async () => {
    setSaving(true);
    try {
      apply(await saveEmails(emails));
      setDirty(false);
      message.success(__("Emails saved.", "memberglut"));
    } catch (e) {
      message.error(e.message);
    } finally {
      setSaving(false);
    }
  };
  const reset = async () => {
    try {
      const d = await resetEmail(email.key);
      setEmails(emails.map((e) => e.key === email.key ? { ...e, subject: d.subject, heading: d.heading, body: d.body, is_default: true } : e));
      message.success(__("Default text restored.", "memberglut"));
    } catch (e) {
      message.error(e.message);
    }
  };
  const sendTest = async () => {
    setSending(true);
    try {
      await testEmail(email.key, { to: testTo, subject: email.subject, heading: email.heading, body: email.body });
      setTestOpen(false);
      message.success(sprintf(__("Test sent to %s.", "memberglut"), testTo));
    } catch (e) {
      message.error(e.message);
    } finally {
      setSending(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PageHeader,
      {
        title: __("Emails", "memberglut"),
        subtitle: __("Every email MemberGlut sends. Turn each on or off and change its words.", "memberglut"),
        actions: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "large", icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faGear }), href: link("settings", { tab: "emails" }), children: __("Sender & design", "memberglut") }),
          dirty && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-fs-unsaved", children: __("Unsaved changes", "memberglut") }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "large", type: "primary", disabled: !dirty, loading: saving, icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faFloppyDisk }), onClick: save, className: "mg-save-btn", children: __("Save emails", "memberglut") })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-layout", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "mg-email-list", children: GROUPS.map(([g, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-group", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mg-email-group-title", children: label }),
        emails.filter((e) => e.group === g).map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `mg-email-item ${e.key === current ? "active" : ""} ${!e.enabled ? "off" : ""}`, onClick: () => setCurrent(e.key), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: e.recipient === "admin" ? faShield : faEnvelope, className: "who" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: e.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { size: "small", checked: e.enabled, onClick: (v, ev) => ev.stopPropagation(), onChange: (v) => set(e.key, { enabled: v }) })
        ] }, e.key))
      ] }, g)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mg-email-editor", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-editor-head", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { children: [
              email.name,
              " ",
              !email.enabled && /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { bordered: false, children: __("Off", "memberglut") }),
              " ",
              !email.is_default && /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { color: "pink", bordered: false, children: __("Customized", "memberglut") })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              email.desc,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mg-muted", children: [
                "· ",
                email.recipient === "admin" ? __("Sent to the admin", "memberglut") : __("Sent to the member", "memberglut")
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-fs-actions", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Segmented, { value: mode, onChange: setMode, options: [{ value: "edit", label: __("Edit", "memberglut"), icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faPen }) }, { value: "preview", label: __("Preview", "memberglut"), icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faMagnifyingGlass }) }] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faPaperPlane }), onClick: () => setTestOpen(true), children: __("Send test", "memberglut") })
          ] })
        ] }),
        mode === "edit" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-form", children: [
          REMINDERS.includes(email.key) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { children: __("Send", "memberglut") }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TypedInputNumber, { min: 1, max: 90, value: email.days, onChange: (v) => set(email.key, { days: v || 1 }), addonAfter: email.key === "trial_ending" ? __("days before the trial ends", "memberglut") : email.key === "renewal_reminder" ? __("days before the automatic renewal", "memberglut") : __("days before the expiry date", "memberglut") })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { children: __("Subject", "memberglut") }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: email.subject, onChange: (e) => set(email.key, { subject: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
              __("Heading", "memberglut"),
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-muted", children: __("(optional, shown at the top of the HTML template)", "memberglut") })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: email.heading, placeholder: email.name, onChange: (e) => set(email.key, { heading: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mg-email-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
              __("Message", "memberglut"),
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-muted", children: __("(a line with only a link becomes a button)", "memberglut") })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input.TextArea, { className: "mg-editor", rows: 12, value: email.body, onChange: (e) => set(email.key, { body: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(SmartTags, { tags }),
          !email.is_default && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "mg-reset-link", onClick: reset, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(FontAwesomeIcon, { icon: faRotateLeft }),
            " ",
            __("Restore the default text", "memberglut")
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Preview, { email })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Modal, { title: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mg-modal-title", children: __("Send a test email", "memberglut") }), open: testOpen, onCancel: () => setTestOpen(false), okText: __("Send", "memberglut"), confirmLoading: sending, onOk: sendTest, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mg-modal-intro", children: __("Smart tags are filled with sample data. Unsaved changes are included.", "memberglut") }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "email", value: testTo, onChange: (e) => setTestTo(e.target.value), placeholder: "you@example.com" })
    ] })
  ] });
}
function EmailsPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Page, { active: "", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Emails, {}) });
}
boot(EmailsPage);
