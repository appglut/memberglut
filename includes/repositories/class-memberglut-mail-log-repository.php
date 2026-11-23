<?php
/**
 * Repository for the mail log table.
 *
 * @package MemberGlut
 */

defined( 'ABSPATH' ) || exit;

/**
 * MemberGlut_Mail_Log_Repository class.
 */
class MemberGlut_Mail_Log_Repository extends MemberGlut_Repository {

	/**
	 * Table.
	 *
	 * @var string
	 */
	protected $table = 'mail_log';

	/**
	 * Columns.
	 *
	 * @var array
	 */
	protected $columns = array( 'id' => '%d', 'user_id' => '%d', 'subscription_id' => '%d', 'email_key' => '%s', 'recipient' => '%s', 'to_email' => '%s', 'subject' => '%s', 'status' => '%s', 'error' => '%s', 'created_at' => '%s' );

	/**
	 * Searchable columns.
	 *
	 * @var string[]
	 */
	protected $searchable = array( 'subject', 'to_email' );
}
