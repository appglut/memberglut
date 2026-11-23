<?php
/**
 * Mail log: every MemberGlut email with its result, visible to the member (My Account › Emails) and to admins
 * (user profile). Also the member's own choice of how long before a date reminders are sent.
 *
 * @package MemberGlut
 */

defined( 'ABSPATH' ) || exit;

/**
 * MemberGlut_Mail_Log class.
 */
class MemberGlut_Mail_Log {

	/**
	 * User meta: days before the date a member wants reminders (0 = no reminders).
	 */
	const DAYS_META = 'memberglut_reminder_days';

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'memberglut_daily', array( __CLASS__, 'prune' ) );
		add_action( 'memberglut_personal_data_erased', array( __CLASS__, 'erase' ), 10, 2 );
	}

	/**
	 * Lead times a member can pick: days => label.
	 *
	 * @return array
	 */
	public static function choices() {
		return (array) apply_filters(
			'memberglut_reminder_choices',
			array(
				1  => __( '1 day before', 'memberglut' ),
				3  => __( '3 days before', 'memberglut' ),
				7  => __( '1 week before', 'memberglut' ),
				14 => __( '2 weeks before', 'memberglut' ),
				30 => __( '1 month before', 'memberglut' ),
			)
		);
	}

	/**
	 * May members choose when they are reminded?
	 *
	 * @return bool
	 */
	public static function member_choice() {
		return (bool) memberglut_setting( 'reminder_member_choice', true );
	}

	/**
	 * The member's saved choice: '' = follow the site, 0 = none, N = days.
	 *
	 * @param int $user_id User.
	 * @return string|int
	 */
	public static function saved_days( $user_id ) {
		$v = get_user_meta( $user_id, self::DAYS_META, true );
		return '' === $v || false === $v ? '' : (int) $v;
	}

	/**
	 * Days before the date a reminder goes out for a member.
	 *
	 * @param int    $user_id User.
	 * @param string $key     Reminder key (expiring_soon, renewal_reminder, trial_ending).
	 * @param int    $default Site default of that email.
	 * @return int 0 = do not send.
	 */
	public static function lead_days( $user_id, $key, $default ) {
		$days  = (int) $default;
		$saved = self::saved_days( $user_id );
		if ( self::member_choice() && '' !== $saved ) {
			$days = (int) $saved;
		}
		/**
		 * Days before the date a reminder is sent to this member (Pro: set by an admin per member).
		 *
		 * @param int    $days    Days, 0 = none.
		 * @param int    $user_id Member.
		 * @param string $key     Reminder key.
		 */
		return max( 0, (int) apply_filters( 'memberglut_member_reminder_days', $days, $user_id, $key ) );
	}

	/**
	 * Largest lead time any member can have (window of the daily query).
	 *
	 * @param int $default Site default.
	 * @return int
	 */
	public static function max_days( $default ) {
		$all = array_keys( self::choices() );
		return (int) apply_filters( 'memberglut_reminder_max_days', max( array_merge( array( (int) $default ), array_map( 'intval', $all ) ) ) );
	}

	/**
	 * Record an email.
	 *
	 * @param array $row user_id, subscription_id, email_key, recipient, to_email, subject, status, error.
	 * @return void
	 */
	public static function record( $row ) {
		memberglut_repo( 'mail_log' )->insert(
			array(
				'user_id'         => (int) $row['user_id'],
				'subscription_id' => ! empty( $row['subscription_id'] ) ? (int) $row['subscription_id'] : null,
				'email_key'       => (string) $row['email_key'],
				'recipient'       => (string) $row['recipient'],
				'to_email'        => mb_substr( (string) $row['to_email'], 0, 190 ),
				'subject'         => mb_substr( (string) $row['subject'], 0, 250 ),
				'status'          => ! empty( $row['status'] ) ? 'sent' : 'failed',
				'error'           => mb_substr( (string) $row['error'], 0, 250 ),
				'created_at'      => memberglut_now(),
			)
		);
	}

	/**
	 * Emails sent to a member (newest first). The member sees only their own emails, not admin notices about them.
	 *
	 * @param int  $user_id Member.
	 * @param int  $limit   Rows.
	 * @param bool $admin   Include admin notices (admin view).
	 * @return array[]
	 */
	public static function for_user( $user_id, $limit = 50, $admin = false ) {
		$where = array( 'user_id' => (int) $user_id );
		if ( ! $admin ) {
			$where['recipient'] = 'member';
		}
		return memberglut_repo( 'mail_log' )->query( array( 'where' => $where, 'orderby' => 'id DESC', 'per_page' => (int) $limit ) );
	}

	/**
	 * Repository args for the admin list filters (status, recipient, email_key, search, from, to, user).
	 *
	 * @param array $f Filters.
	 * @return array
	 */
	public static function filter_args( $f ) {
		$where = array();
		foreach ( array( 'status', 'recipient', 'email_key' ) as $k ) {
			if ( ! empty( $f[ $k ] ) ) {
				$where[ $k ] = $f[ $k ];
			}
		}
		if ( ! empty( $f['user'] ) ) {
			$where['user_id'] = (int) $f['user'];
		}
		if ( ! empty( $f['from'] ) ) {
			$where['created_at >='] = memberglut_parse_date( $f['from'] );
		}
		if ( ! empty( $f['to'] ) ) {
			$where['created_at <='] = memberglut_parse_date( $f['to'], true );
		}
		return array( 'where' => $where, 'search' => ! empty( $f['search'] ) ? $f['search'] : '' );
	}

	/**
	 * Name of an email.
	 *
	 * @param string $key Key.
	 * @return string
	 */
	public static function name( $key ) {
		$e = MemberGlut_Mailer::get( $key );
		return $e ? $e['name'] : $key;
	}

	/**
	 * Daily cleanup (Settings › Emails › Keep the mail log).
	 *
	 * @return void
	 */
	public static function prune() {
		$days = (int) memberglut_setting( 'mail_log_days', 365 );
		if ( $days > 0 ) {
			memberglut_repo( 'mail_log' )->delete_where( array( 'created_at <' => gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS ) ) );
		}
	}

	/**
	 * Privacy eraser.
	 *
	 * @param string $email   Email.
	 * @param int    $user_id User.
	 * @return void
	 */
	public static function erase( $email, $user_id ) {
		if ( $user_id ) {
			memberglut_repo( 'mail_log' )->delete_where( array( 'user_id' => (int) $user_id ) );
		}
		if ( $email ) {
			memberglut_repo( 'mail_log' )->delete_where( array( 'to_email' => $email ) );
		}
	}
}
