<?php
/**
 * Email log endpoints: GET /mail-log · DELETE /mail-log (clear).
 *
 * @package MemberGlut
 */

defined( 'ABSPATH' ) || exit;

/**
 * MemberGlut_REST_Mail_Log class.
 */
class MemberGlut_REST_Mail_Log extends MemberGlut_REST_Controller {

	const CAP = 'memberglut_manage_emails';

	/**
	 * Routes.
	 *
	 * @return void
	 */
	public function register_routes() {
		$this->route( '/mail-log', 'GET', 'index', self::CAP );
		$this->route( '/mail-log', 'DELETE', 'clear', self::CAP );
	}

	/**
	 * Filters from the request.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return array
	 */
	private function filters( WP_REST_Request $r ) {
		return array(
			'status'    => sanitize_key( (string) $r->get_param( 'status' ) ),
			'recipient' => sanitize_key( (string) $r->get_param( 'recipient' ) ),
			'email_key' => sanitize_key( (string) $r->get_param( 'email_key' ) ),
			'search'    => sanitize_text_field( (string) $r->get_param( 'search' ) ),
			'from'      => sanitize_text_field( (string) $r->get_param( 'from' ) ),
			'to'        => sanitize_text_field( (string) $r->get_param( 'to' ) ),
			'user'      => absint( $r->get_param( 'user' ) ),
		);
	}

	/**
	 * List.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function index( WP_REST_Request $request ) {
		list( $page, $per_page ) = $this->pagination( $request, 20 );
		$f     = $this->filters( $request );
		$repo  = memberglut_repo( 'mail_log' );
		$args  = MemberGlut_Mail_Log::filter_args( $f );
		$rows  = $repo->query( array_merge( $args, array( 'orderby' => 'id DESC', 'page' => $page, 'per_page' => $per_page ) ) );
		$names = array();
		$items = array();
		foreach ( $rows as $m ) {
			$uid = (int) $m['user_id'];
			if ( $uid && ! isset( $names[ $uid ] ) ) {
				$u             = get_userdata( $uid );
				$names[ $uid ] = $u ? $u->display_name : '';
			}
			$items[] = array(
				'id'        => (int) $m['id'],
				'user_id'   => $uid,
				'member'    => $uid && ! empty( $names[ $uid ] ) ? $names[ $uid ] : '',
				'email_key' => $m['email_key'],
				'email'     => MemberGlut_Mail_Log::name( $m['email_key'] ),
				'recipient' => $m['recipient'],
				'to'        => $m['to_email'],
				'subject'   => $m['subject'],
				'status'    => $m['status'],
				'error'     => $m['error'],
				'date'      => memberglut_iso( $m['created_at'] ),
			);
		}
		$base    = MemberGlut_Mail_Log::filter_args( array_merge( $f, array( 'status' => '' ) ) );
		$summary = array(
			'sent'   => $repo->count( array( 'where' => array_merge( $base['where'], array( 'status' => 'sent' ) ), 'search' => isset( $base['search'] ) ? $base['search'] : '' ) ),
			'failed' => $repo->count( array( 'where' => array_merge( $base['where'], array( 'status' => 'failed' ) ), 'search' => isset( $base['search'] ) ? $base['search'] : '' ) ),
		);
		$emails = array();
		foreach ( MemberGlut_Mailer::all() as $key => $e ) {
			$emails[] = array( 'value' => $key, 'label' => $e['name'] );
		}
		return $this->paginated( $items, $repo->count( $args ), $page, $per_page, array( 'summary' => $summary, 'emails' => $emails ) );
	}

	/**
	 * Delete the whole log.
	 *
	 * @return WP_REST_Response
	 */
	public function clear() {
		memberglut_repo( 'mail_log' )->truncate();
		return rest_ensure_response( array( 'cleared' => true ) );
	}
}
