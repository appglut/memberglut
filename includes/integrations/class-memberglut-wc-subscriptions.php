<?php
/**
 * WooCommerce Subscriptions bridge (free).
 *
 * A subscription product gives a MemberGlut plan. WooCommerce Subscriptions stays the billing engine and this class
 * mirrors its lifecycle onto the member's MemberGlut subscription:
 *
 *  - active           → plan given (or given back after being on hold);
 *  - renewal payment  → period extended and the renewal recorded as a MemberGlut payment;
 *  - on hold          → access paused (Pro can add a grace period first);
 *  - pending cancel   → canceled, access until the paid period ends;
 *  - cancelled/expired→ access ended.
 *
 * A member who cancels the membership in MemberGlut also cancels the WooCommerce subscription.
 *
 * @package MemberGlut
 */

defined( 'ABSPATH' ) || exit;

/**
 * MemberGlut_WC_Subscriptions class.
 */
class MemberGlut_WC_Subscriptions {

	/**
	 * Gateway id stored on the MemberGlut subscription.
	 */
	const GATEWAY = 'wc_subscriptions';

	/**
	 * Product meta: plan a subscription product gives.
	 */
	const PLAN_META = '_memberglut_wcs_plan';

	/**
	 * Set while we change a WooCommerce subscription ourselves (no echo back).
	 *
	 * @var bool
	 */
	private static $busy = false;

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'plugins_loaded', array( __CLASS__, 'load' ), 30 );
		if ( did_action( 'plugins_loaded' ) ) {
			self::load();
		}
	}

	/**
	 * Is WooCommerce Subscriptions active?
	 *
	 * @return bool
	 */
	public static function active() {
		return class_exists( 'WC_Subscriptions' ) && function_exists( 'wcs_get_subscription' );
	}

	/**
	 * Hook the bridge once WooCommerce Subscriptions is there.
	 *
	 * @return void
	 */
	public static function load() {
		static $done = false;
		if ( $done || ! self::active() ) {
			return;
		}
		$done = true;

		add_action( 'woocommerce_product_options_general_product_data', array( __CLASS__, 'product_field' ) );
		add_action( 'woocommerce_process_product_meta', array( __CLASS__, 'save_product' ) );

		add_action( 'woocommerce_subscription_status_active', array( __CLASS__, 'on_active' ) );
		add_action( 'woocommerce_subscription_renewal_payment_complete', array( __CLASS__, 'on_renewal' ), 10, 2 );
		add_action( 'woocommerce_subscription_status_on-hold', array( __CLASS__, 'on_hold' ) );
		add_action( 'woocommerce_subscription_status_pending-cancel', array( __CLASS__, 'on_pending_cancel' ) );
		add_action( 'woocommerce_subscription_status_cancelled', array( __CLASS__, 'on_cancelled' ) );
		add_action( 'woocommerce_subscription_status_expired', array( __CLASS__, 'on_expired' ) );

		add_action( 'memberglut_cancel_gateway_subscription', array( __CLASS__, 'cancel_in_woocommerce' ), 10, 2 );
		add_filter( 'memberglut_sweep_skip_subscription', array( __CLASS__, 'sweep_skip' ), 10, 2 );
	}

	/* ---------------------------------------------------------------------
	 * Product setting
	 * ------------------------------------------------------------------ */

	/**
	 * Field in Product data › General, shown for subscription products.
	 *
	 * @return void
	 */
	public static function product_field() {
		global $post;
		$options = array( '' => __( '— None —', 'memberglut' ) );
		foreach ( MemberGlut_Plans::all() as $p ) {
			$options[ $p['id'] ] = $p['name'];
		}
		echo '<div class="options_group show_if_subscription show_if_variable-subscription">';
		wp_nonce_field( 'memberglut_wcs_product', '_memberglut_wcs_nonce' );
		woocommerce_wp_select(
			array(
				'id'          => self::PLAN_META,
				'label'       => __( 'MemberGlut plan', 'memberglut' ),
				'options'     => $options,
				'value'       => get_post_meta( $post->ID, self::PLAN_META, true ),
				'desc_tip'    => true,
				'description' => __( 'Subscribers get this plan while their subscription is active. Renewals extend it, a failed payment pauses it and a canceled or expired subscription ends it.', 'memberglut' ),
			)
		);
		echo '</div>';
	}

	/**
	 * Save the product field.
	 *
	 * @param int $post_id Product.
	 * @return void
	 */
	public static function save_product( $post_id ) {
		if ( ! isset( $_POST['_memberglut_wcs_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_memberglut_wcs_nonce'] ) ), 'memberglut_wcs_product' ) ) {
			return;
		}
		$plan = isset( $_POST[ self::PLAN_META ] ) ? absint( $_POST[ self::PLAN_META ] ) : 0;
		if ( $plan && MemberGlut_Plans::get( $plan ) ) {
			update_post_meta( $post_id, self::PLAN_META, $plan );
		} else {
			delete_post_meta( $post_id, self::PLAN_META );
		}
	}

	/**
	 * Plan a subscription line item gives.
	 *
	 * @param WC_Order_Item_Product $item Item.
	 * @return int Plan id, 0 = none.
	 */
	public static function plan_of_item( $item ) {
		$product_id   = (int) $item->get_product_id();
		$variation_id = (int) $item->get_variation_id();
		$plan         = (int) get_post_meta( $product_id, self::PLAN_META, true );
		/**
		 * Plan a WooCommerce Subscriptions line item gives (Pro: per variation).
		 *
		 * @param int                   $plan         Plan id.
		 * @param WC_Order_Item_Product $item         Item.
		 * @param int                   $variation_id Variation.
		 */
		$plan = (int) apply_filters( 'memberglut_wcs_item_plan', $plan, $item, $variation_id );
		return $plan && MemberGlut_Plans::get( $plan ) ? $plan : 0;
	}

	/**
	 * Plan ids a WooCommerce subscription gives.
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return int[]
	 */
	public static function plans_of( $wcs ) {
		$out = array();
		foreach ( $wcs->get_items() as $item ) {
			$plan = self::plan_of_item( $item );
			if ( $plan ) {
				$out[ $plan ] = $plan;
			}
		}
		return array_values( $out );
	}

	/* ---------------------------------------------------------------------
	 * Linking
	 * ------------------------------------------------------------------ */

	/**
	 * Key stored in gateway_subscription_id.
	 *
	 * @param int $wcs_id  WooCommerce subscription.
	 * @param int $plan_id Plan.
	 * @return string
	 */
	public static function key( $wcs_id, $plan_id ) {
		return (int) $wcs_id . ':' . (int) $plan_id;
	}

	/**
	 * MemberGlut subscription linked to a WooCommerce subscription and plan.
	 *
	 * @param int $wcs_id  WooCommerce subscription.
	 * @param int $plan_id Plan.
	 * @return array|null
	 */
	public static function find( $wcs_id, $plan_id ) {
		$rows = memberglut_repo( 'subscriptions' )->query(
			array(
				'where' => array( 'gateway' => self::GATEWAY, 'gateway_subscription_id' => self::key( $wcs_id, $plan_id ) ),
				'per_page' => 1,
			)
		);
		return $rows ? $rows[0] : null;
	}

	/**
	 * All MemberGlut subscriptions linked to a WooCommerce subscription.
	 *
	 * @param int $wcs_id WooCommerce subscription.
	 * @return array[]
	 */
	public static function linked( $wcs_id ) {
		global $wpdb;
		return memberglut_repo( 'subscriptions' )->query(
			array(
				'where' => array(
					'gateway'                       => self::GATEWAY,
					'gateway_subscription_id LIKE'  => $wpdb->esc_like( (int) $wcs_id . ':' ) . '%',
				),
			)
		);
	}

	/**
	 * WooCommerce subscription of a MemberGlut subscription.
	 *
	 * @param array $sub Row.
	 * @return WC_Subscription|null
	 */
	public static function wcs_of( $sub ) {
		if ( self::GATEWAY !== $sub['gateway'] ) {
			return null;
		}
		$id  = (int) $sub['gateway_subscription_id'];
		$wcs = $id ? wcs_get_subscription( $id ) : null;
		return $wcs ? $wcs : null;
	}

	/**
	 * A date of a WooCommerce subscription as UTC "Y-m-d H:i:s", empty when not set.
	 *
	 * @param WC_Subscription $wcs  Subscription.
	 * @param string          $type next_payment, end, trial_end.
	 * @return string
	 */
	private static function date( $wcs, $type ) {
		$d = $wcs->get_date( $type, 'gmt' );
		return $d && '0' !== (string) $d ? (string) $d : '';
	}

	/**
	 * End of the paid period: next payment, else the end date, else open ended.
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return string|null UTC, null = no end.
	 */
	private static function period_end( $wcs ) {
		$next = self::date( $wcs, 'next_payment' );
		if ( $next && strtotime( $next . ' UTC' ) > time() ) {
			return $next;
		}
		$end = self::date( $wcs, 'end' );
		return $end ? $end : null;
	}

	/* ---------------------------------------------------------------------
	 * WooCommerce Subscriptions → MemberGlut
	 * ------------------------------------------------------------------ */

	/**
	 * Subscription is active (first payment, reactivated or resumed).
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return void
	 */
	public static function on_active( $wcs ) {
		$user_id = (int) $wcs->get_user_id();
		if ( ! $user_id ) {
			return;
		}
		$end   = self::period_end( $wcs );
		$trial = self::date( $wcs, 'trial_end' );
		foreach ( self::plans_of( $wcs ) as $plan_id ) {
			$sub = self::find( $wcs->get_id(), $plan_id );
			if ( ! $sub ) {
				$sub = MemberGlut_Subscription_Service::create(
					$user_id,
					$plan_id,
					array(
						'status'                  => $trial && strtotime( $trial . ' UTC' ) > time() ? 'trialing' : 'active',
						'expires'                 => $end,
						'source'                  => self::GATEWAY,
						'gateway'                 => self::GATEWAY,
						'gateway_subscription_id' => self::key( $wcs->get_id(), $plan_id ),
						'billing_amount'          => (float) $wcs->get_total(),
						'allow_duplicate'         => true,
						'meta'                    => array( 'wc_subscription' => (int) $wcs->get_id() ),
					)
				);
				if ( is_wp_error( $sub ) ) {
					/* translators: %s: error */
					$wcs->add_order_note( sprintf( __( 'MemberGlut: could not give the plan: %s', 'memberglut' ), $sub->get_error_message() ) );
					continue;
				}
				self::record_first_payment( $wcs, $sub );
				/* translators: %s: plan */
				$wcs->add_order_note( sprintf( __( 'MemberGlut: %s plan given.', 'memberglut' ), MemberGlut_Plans::get( $plan_id )['name'] ) );
				continue;
			}
			if ( in_array( $sub['status'], array( 'on_hold', 'canceled', 'expired' ), true ) ) {
				// Back to active (payment recovered / resumed / reactivated).
				memberglut_repo( 'subscriptions' )->update( $sub['id'], array( 'canceled_at' => null ) );
				MemberGlut_Subscription_Service::activate( $sub['id'], array( 'expires' => $end ) );
			} elseif ( $end && $end !== $sub['expires_at'] ) {
				memberglut_repo( 'subscriptions' )->update( $sub['id'], array( 'expires_at' => $end, 'next_payment_at' => $end ) );
				MemberGlut_Subscription_Service::flush( $user_id );
			}
		}
		do_action( 'memberglut_wcs_activated', $wcs );
	}

	/**
	 * The first payment of a new subscription as a MemberGlut payment (revenue, invoices).
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @param array           $sub MemberGlut subscription.
	 * @return void
	 */
	private static function record_first_payment( $wcs, $sub ) {
		$order = $wcs->get_parent();
		if ( ! $order ) {
			return;
		}
		$txn = 'wc-order-' . $order->get_id();
		if ( memberglut_repo( 'payments' )->find_by( array( 'transaction_id' => $txn ) ) ) {
			return;
		}
		$p = MemberGlut_Payments::create(
			array(
				'user_id'         => $sub['user_id'],
				'subscription_id' => $sub['id'],
				'plan_id'         => $sub['plan_id'],
				'type'            => 'new',
				'gateway'         => self::GATEWAY,
				'amount'          => (float) $order->get_total(),
				'subtotal'        => (float) $order->get_subtotal(),
				'tax'             => (float) $order->get_total_tax(),
				'transaction_id'  => $txn,
				'note'            => sprintf( /* translators: %s: order number */ __( 'WooCommerce order #%s', 'memberglut' ), $order->get_order_number() ),
				'meta'            => array( 'trial' => (float) $order->get_total() <= 0, 'wc_order' => (int) $order->get_id() ),
			)
		);
		MemberGlut_Payments::complete( $p['id'] );
	}

	/**
	 * A renewal was paid: extend the period.
	 *
	 * @param WC_Subscription $wcs        Subscription.
	 * @param WC_Order        $last_order Renewal order.
	 * @return void
	 */
	public static function on_renewal( $wcs, $last_order = null ) {
		$end = self::period_end( $wcs );
		foreach ( self::plans_of( $wcs ) as $plan_id ) {
			$sub = self::find( $wcs->get_id(), $plan_id );
			if ( ! $sub ) {
				self::on_active( $wcs ); // Subscription that existed before the plan was linked.
				continue;
			}
			$txn = $last_order ? 'wc-order-' . $last_order->get_id() : '';
			if ( $txn ) {
				MemberGlut_Payments::record_renewal( $sub, (float) $last_order->get_total(), $txn, $end ? $end : '' );
			} else {
				MemberGlut_Subscription_Service::renew( $sub['id'], $end ? array( 'period_end' => $end ) : array() );
			}
		}
	}

	/**
	 * Subscription on hold (failed renewal, manual hold).
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return void
	 */
	public static function on_hold( $wcs ) {
		foreach ( self::linked( $wcs->get_id() ) as $sub ) {
			/**
			 * Return false to keep access for now (Pro grace period); put_on_hold() is then up to the caller.
			 *
			 * @param bool            $hold Put the member on hold now.
			 * @param array           $sub  MemberGlut subscription.
			 * @param WC_Subscription $wcs  Subscription.
			 */
			if ( ! in_array( $sub['status'], array( 'active', 'trialing' ), true ) ) {
				continue;
			}
			if ( apply_filters( 'memberglut_wcs_put_on_hold', true, $sub, $wcs ) ) {
				MemberGlut_Subscription_Service::put_on_hold( $sub['id'] );
			}
		}
	}

	/**
	 * Canceled by the customer: access until the end of the paid period.
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return void
	 */
	public static function on_pending_cancel( $wcs ) {
		$end = self::date( $wcs, 'end' );
		self::$busy = true;
		foreach ( self::linked( $wcs->get_id() ) as $sub ) {
			if ( in_array( $sub['status'], array( 'canceled', 'expired', 'abandoned' ), true ) ) {
				continue;
			}
			if ( $end ) {
				memberglut_repo( 'subscriptions' )->update( $sub['id'], array( 'expires_at' => $end ) );
			}
			MemberGlut_Subscription_Service::cancel( $sub['id'] );
		}
		self::$busy = false;
	}

	/**
	 * Cancelled now.
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return void
	 */
	public static function on_cancelled( $wcs ) {
		self::$busy = true;
		foreach ( self::linked( $wcs->get_id() ) as $sub ) {
			if ( ! in_array( $sub['status'], array( 'expired', 'abandoned' ), true ) ) {
				MemberGlut_Subscription_Service::cancel( $sub['id'], true );
			}
		}
		self::$busy = false;
	}

	/**
	 * Expired (end date or length reached).
	 *
	 * @param WC_Subscription $wcs Subscription.
	 * @return void
	 */
	public static function on_expired( $wcs ) {
		self::$busy = true;
		foreach ( self::linked( $wcs->get_id() ) as $sub ) {
			if ( ! in_array( $sub['status'], array( 'expired', 'abandoned' ), true ) ) {
				MemberGlut_Subscription_Service::expire( $sub['id'], __( '(WooCommerce subscription expired)', 'memberglut' ) );
			}
		}
		self::$busy = false;
	}

	/* ---------------------------------------------------------------------
	 * MemberGlut → WooCommerce Subscriptions
	 * ------------------------------------------------------------------ */

	/**
	 * The member (or an admin) canceled the membership: cancel the WooCommerce subscription too.
	 *
	 * @param array  $sub  Row.
	 * @param string $when now | period_end | cycles_complete.
	 * @return void
	 */
	public static function cancel_in_woocommerce( $sub, $when ) {
		if ( self::$busy || self::GATEWAY !== $sub['gateway'] ) {
			return;
		}
		$wcs = self::wcs_of( $sub );
		if ( ! $wcs ) {
			return;
		}
		$target = 'now' === $when ? 'cancelled' : 'pending-cancel';
		if ( $wcs->has_status( array( 'cancelled', 'expired', 'pending-cancel' ) ) || ! $wcs->can_be_updated_to( $target ) ) {
			return;
		}
		self::$busy = true;
		try {
			$wcs->update_status( $target, __( 'Canceled from the MemberGlut membership.', 'memberglut' ) );
		} catch ( Exception $e ) {
			memberglut_log( 'error', 'payment', 'Could not cancel WooCommerce subscription ' . $wcs->get_id() . ': ' . $e->getMessage() );
		}
		self::$busy = false;
	}

	/**
	 * WooCommerce Subscriptions decides when an active subscription ends, not the expiry sweep
	 * (a renewal can arrive a little after the period end).
	 *
	 * @param bool  $skip Skip.
	 * @param array $sub  Row.
	 * @return bool
	 */
	public static function sweep_skip( $skip, $sub ) {
		if ( $skip || self::GATEWAY !== $sub['gateway'] ) {
			return $skip;
		}
		$wcs = self::wcs_of( $sub );
		return $wcs && $wcs->has_status( 'active' );
	}
}
