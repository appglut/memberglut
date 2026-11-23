import React, { useCallback, useEffect, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import {
  App, Table, Button, Input, Select, DatePicker, Tooltip, Popconfirm,
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass, faEnvelopeCircleCheck, faTriangleExclamation, faTrash,
} from '@fortawesome/free-solid-svg-icons';
import Page, { PageHeader, StatCard, StatusBadge } from '../components/Page';
import { link, queryArg } from '../components/adminData';
import * as api from '../services/api';
import { dateTime } from '../services/format';
import { L } from '../services/lookups';

const STATUS = { sent: __( 'Sent', 'memberglut' ), failed: __( 'Failed', 'memberglut' ) };
const canClear = L.can ? L.can.manage_settings !== false : true;

function MailLog() {
  const { message } = App.useApp();
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ sent: 0, failed: 0 });
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [emailKey, setEmailKey] = useState(null);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const user = queryArg('user') || '';

  const filters = {
    status, recipient: recipient || '', email_key: emailKey || '', search: query, user,
    from: range ? range[0].format('YYYY-MM-DD') : '', to: range ? range[1].format('YYYY-MM-DD') : '',
  };

  const load = useCallback(() => {
    setLoading(true);
    api.getMailLog({ ...filters, page, per_page: pageSize })
      .then((r) => { setRows(r.items); setTotal(r.total); setSummary(r.summary); setEmails(r.emails || []); })
      .catch((e) => message.error(e.message))
      .finally(() => setLoading(false));
  }, [JSON.stringify(filters), page, pageSize]);

  useEffect(load, [load]);
  useEffect(() => { const t = setTimeout(() => { setQuery(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);

  const clear = () => api.clearMailLog().then(() => { message.success(__( 'The email log was cleared.', 'memberglut' )); setPage(1); load(); }).catch((e) => message.error(e.message));

  const columns = [
    { title: __( 'Date', 'memberglut' ), dataIndex: 'date', width: 170, render: dateTime },
    {
      title: __( 'Member', 'memberglut' ),
      dataIndex: 'member',
      render: (v, r) => <>{r.user_id && v ? <a href={link('member_detail', { id: r.user_id })}>{v}</a> : '—'}<div className="mg-muted">{r.to}</div></>,
    },
    { title: __( 'Email', 'memberglut' ), dataIndex: 'email', render: (v, r) => <>{v}<div className="mg-muted">{r.recipient === 'admin' ? __( 'To the admin', 'memberglut' ) : __( 'To the member', 'memberglut' )}</div></> },
    { title: __( 'Subject', 'memberglut' ), dataIndex: 'subject' },
    {
      title: __( 'Status', 'memberglut'),
      dataIndex: 'status',
      width: 110,
      render: (v, r) => (r.error ? <Tooltip title={r.error}><span><StatusBadge status={v} label={STATUS[v] || v} /></span></Tooltip> : <StatusBadge status={v} label={STATUS[v] || v} />),
    },
  ];

  return (
    <>
      <PageHeader
        title={__( 'Email Log', 'memberglut' )}
        subtitle={__( 'Every email MemberGlut sent, to whom, and whether it went out. Members see their own on My Account › Emails.', 'memberglut' )}
        actions={canClear && (
          <Popconfirm title={__( 'Delete the whole email log?', 'memberglut' )} okText={__( 'Delete', 'memberglut' )} okButtonProps={{ danger: true }} onConfirm={clear}>
            <Button size="large" danger icon={<FontAwesomeIcon icon={faTrash} />}>{__( 'Clear log', 'memberglut' )}</Button>
          </Popconfirm>
        )}
      />

      <div className="mg-stats-row">
        <StatCard icon={<FontAwesomeIcon icon={faEnvelopeCircleCheck} />} label={__( 'Sent', 'memberglut' )} value={summary.sent} trend="up" />
        <StatCard icon={<FontAwesomeIcon icon={faTriangleExclamation} />} label={__( 'Failed', 'memberglut' )} value={summary.failed} hint={summary.failed ? __( 'Check your mail settings or an SMTP plugin', 'memberglut' ) : ''} trend="down" />
      </div>

      <div className="mg-filter-tabs">
        {[['', __( 'All', 'memberglut' ), summary.sent + summary.failed], ['sent', STATUS.sent, summary.sent], ['failed', STATUS.failed, summary.failed]].map(([k, l, n]) => (
          <button key={k || 'all'} type="button" className={`mg-filter-tab ${status === k ? 'active' : ''}`} onClick={() => { setStatus(k); setPage(1); }}>{l} <span className="mg-filter-count">{n}</span></button>
        ))}
      </div>

      <div className="mg-table-wrap">
        <div className="mg-table-toolbar">
          <div className="mg-table-toolbar-left">
            <Input allowClear prefix={<FontAwesomeIcon icon={faMagnifyingGlass} />} placeholder={__( 'Search subject or address…', 'memberglut' )} value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 300 }} />
            <Select allowClear showSearch optionFilterProp="label" placeholder={__( 'All emails', 'memberglut' )} value={emailKey} onChange={(v) => { setEmailKey(v); setPage(1); }} options={emails} style={{ width: 220 }} />
            <Select allowClear placeholder={__( 'Members and admins', 'memberglut' )} value={recipient} onChange={(v) => { setRecipient(v); setPage(1); }} options={[{ value: 'member', label: __( 'Sent to members', 'memberglut' ) }, { value: 'admin', label: __( 'Sent to admins', 'memberglut' ) }]} style={{ width: 190 }} />
            <DatePicker.RangePicker value={range} onChange={(v) => { setRange(v); setPage(1); }} />
          </div>
        </div>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          onChange={(pg) => { setPage(pg.current); setPageSize(pg.pageSize); }}
          pagination={{ current: page, pageSize, total, showSizeChanger: true, showTotal: (t) => sprintf( __( '%d emails', 'memberglut' ), t ) }}
        />
      </div>
    </>
  );
}

export function MailLogPage() {
  return <Page active="mail_log"><MailLog /></Page>;
}
