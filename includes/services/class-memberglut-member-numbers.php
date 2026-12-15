<?php
/**
 * Membership numbers: a unique, formatted member ID such as MG-00042.
 *
 * The counter is stored as a plain number per user (user meta) and drawn from one counter option, so a number is
 * never handed out twice, also when two sign-ups arrive at the same moment. The prefix and the number of digits
 * are applied when the number is shown, so changing them re-labels every member and keeps the order.
 *
 * Numbers are given to new members when they register (or are added by an admin), to members who show up without
 * one the first time their number is needed (account page, email, admin screens), and to everyone who is already a
 * member when the feature is switched on (in batches, oldest first).
 *
 * @package MemberGlut
 */

defined( 'ABSPATH' ) || exit;

/**
 * MemberGlut_Member_Numbers class.
 */
class MemberGlut_Member_Numbers {

	/**
	 * User meta that holds the member's number (an integer).
	 */
	const META = 'memberglut_member_no';

	/**
	 * Option that holds the last number handed out.
	 */
	const COUNTER = 'memberglut_member_no_last';

	/**
	 * Hook that numbers the existing members in batches.
	 */
	const BATCH_HOOK = 'memberglut_number_members_batch';

	/**
	 * Members numbered per batch.
	 */
	const BATCH = 200;

	/**
	 * Hook in.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'memberglut_user_registered', array( __CLASS__, 'on_registered' ), 10, 1 );
		add_action( 'memberglut_settings_updated', array( __CLASS__, 'on_settings_updated' ), 10, 2 );
		add_action( self::BATCH_HOOK, array( __CLASS__, 'run_batch' ) );
		add_action( 'memberglut_daily', array( __CLASS__, 'run_batch' ) ); // Members who joined another way (WooCommerce, an admin import) get theirs here.
		add_filter( 'memberglut_email_tags', array( __CLASS__, 'email_tags' ), 10, 2 );
	}

	/**
	 * Is the feature on?
	 *
	 * @return bool
	 */
	public static function enabled() {
		return (bool) memberglut_setting( 'member_numbers', false );
	}

	/**
	 * A number as text: prefix, then the number with leading zeros.
	 *
	 * @param int $number Number.
	 * @return string
	 */
	public static function format( $number ) {
		$number = (int) $number;
		if ( $number < 1 ) {
			return '';
		}
		$prefix = substr( preg_replace( '/[^A-Za-z0-9_#.\/-]/', '', (string) memberglut_setting( 'member_number_prefix', 'MG-' ) ), 0, 12 );
		$digits = max( 1, min( 12, (int) memberglut_setting( 'member_number_digits', 5 ) ) );
		return $prefix . str_pad( (string) $number, $digits, '0', STR_PAD_LEFT );
	}

	/**
	 * The member's number as text. Empty when the feature is off or the user does not exist.
	 *
	 * @param int  $user_id User.
	 * @param bool $assign  Give a number now if the member has none.
	 * @return string
	 */
	public static function get( $user_id, $assign = true ) {
		$user_id = (int) $user_id;
		if ( $user_id < 1 || ! self::enabled() ) {
			return '';
		}
		$number = (int) get_user_meta( $user_id, self::META, true );
		if ( $number < 1 && $assign ) {
			$number = self::assign( $user_id );
		}
		return self::format( $number );
	}

	/**
	 * Give a user the next number, unless they have one. Returns the number (0 if none could be given).
	 *
	 * @param int $user_id User.
	 * @return int
	 */
	public static function assign( $user_id ) {
		$user_id = (int) $user_id;
		if ( $user_id < 1 || ! get_userdata( $user_id ) ) {
			return 0;
		}
		$existing = (int) get_user_meta( $user_id, self::META, true );
		if ( $existing > 0 ) {
			return $existing;
		}
		$number = self::next_number();
		if ( $number < 1 ) {
			return 0;
		}
		// A unique add: if another request numbered this user first, theirs stands and this number is skipped.
		if ( ! add_user_meta( $user_id, self::META, $number, true ) ) {
			return (int) get_user_meta( $user_id, self::META, true );
		}
		return $number;
	}

	/**
	 * Draw the next number from the counter. A compare-and-swap on the option row keeps it unique under load.
	 *
	 * @return int
	 */
	private static function next_number() {
		global $wpdb;
		$start = max( 1, (int) memberglut_setting( 'member_number_start', 1 ) );
		for ( $try = 0; $try < 8; $try++ ) {
			// Read the row itself, not the object cache, so two processes never agree on the same value.
			$last = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::COUNTER ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- Atomic counter; the cache must not be used here.
			if ( null === $last ) {
				$candidate = $start;
				// INSERT IGNORE on the unique option name: of two requests racing for the first number, only one inserts.
				$added = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::COUNTER, (string) $candidate ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- Atomic counter.
				if ( 1 === (int) $added ) {
					wp_cache_delete( self::COUNTER, 'options' );
					wp_cache_delete( 'notoptions', 'options' );
					return $candidate;
				}
				continue;
			}
			$candidate = max( (int) $last + 1, $start );
			$changed   = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value = %s", (string) $candidate, self::COUNTER, (string) $last ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- Atomic counter.
			if ( 1 === (int) $changed ) {
				wp_cache_delete( self::COUNTER, 'options' );
				wp_cache_delete( 'notoptions', 'options' );
				return $candidate;
			}
		}
		return 0;
	}

	/**
	 * Find the user with a number. Accepts the full text (MG-00042) or just the digits.
	 *
	 * @param string $text Text typed by an admin.
	 * @return int User ID, 0 if none.
	 */
	public static function find_user_id( $text ) {
		$text = trim( (string) $text );
		if ( '' === $text ) {
			return 0;
		}
		$digits = preg_replace( '/\D+/', '', $text );
		if ( '' === $digits || strlen( $digits ) > 12 ) {
			return 0;
		}
		$users = get_users(
			array(
				'meta_key'   => self::META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- One lookup by member number.
				'meta_value' => (int) $digits, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- One lookup by member number.
				'number'     => 1,
				'fields'     => 'ID',
			)
		);
		return $users ? (int) $users[0] : 0;
	}

	/**
	 * A new member gets a number.
	 *
	 * @param int $user_id User.
	 * @return void
	 */
	public static function on_registered( $user_id ) {
		if ( self::enabled() ) {
			self::assign( $user_id );
		}
	}

	/**
	 * Switching the feature on numbers the members that already exist.
	 *
	 * @param array $new New settings.
	 * @param array $old Old settings.
	 * @return void
	 */
	public static function on_settings_updated( $new, $old ) {
		$was = is_array( $old ) && ! empty( $old['member_numbers'] );
		$is  = is_array( $new ) && ! empty( $new['member_numbers'] );
		if ( $is && ! $was ) {
			self::run_batch();
		}
	}

	/**
	 * Number a batch of members who have none (oldest sign-up first) and queue the next batch if some are left.
	 *
	 * @return int How many were numbered.
	 */
	public static function run_batch() {
		global $wpdb;
		if ( ! self::enabled() ) {
			return 0;
		}
		$subs = memberglut_repo( 'subscriptions' )->table();
		// Members: anyone with a subscription (not abandoned) or with a MemberGlut account status.
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter -- Table names come from $wpdb and the plugin table list; values are prepared.
		$ids = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT u.ID FROM {$wpdb->users} u
				WHERE NOT EXISTS (SELECT 1 FROM {$wpdb->usermeta} nm WHERE nm.user_id = u.ID AND nm.meta_key = %s)
				AND ( EXISTS (SELECT 1 FROM `{$subs}` s WHERE s.user_id = u.ID AND s.status != 'abandoned')
					OR EXISTS (SELECT 1 FROM {$wpdb->usermeta} am WHERE am.user_id = u.ID AND am.meta_key = %s) )
				ORDER BY u.user_registered ASC, u.ID ASC
				LIMIT %d",
				self::META,
				MemberGlut_Approval::META,
				self::BATCH + 1
			)
		);
		// phpcs:enable WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter
		$more = count( $ids ) > self::BATCH;
		$done = 0;
		foreach ( array_slice( $ids, 0, self::BATCH ) as $id ) {
			if ( self::assign( (int) $id ) > 0 ) {
				++$done;
			}
		}
		if ( $more && ! wp_next_scheduled( self::BATCH_HOOK ) ) {
			wp_schedule_single_event( time() + 30, self::BATCH_HOOK );
		}
		return $done;
	}

	/**
	 * The {member_number} email tag.
	 *
	 * @param array $values Tag values.
	 * @param array $ctx    Email context.
	 * @return array
	 */
	public static function email_tags( $values, $ctx ) {
		$user_id                 = isset( $ctx['user'] ) && $ctx['user'] instanceof WP_User ? $ctx['user']->ID : ( isset( $ctx['user_id'] ) ? (int) $ctx['user_id'] : 0 );
		$values['member_number'] = $user_id ? self::get( $user_id ) : '';
		return $values;
	}
}
