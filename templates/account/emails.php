<?php
/**
 * Account › Emails. Override in yourtheme/memberglut/account/emails.php.
 *
 * @package MemberGlut
 *
 * @var WP_User $user    Member.
 * @var array[] $rows    date, name, subject, to, sent.
 * @var bool    $choice  May the member pick the reminder time.
 * @var array   $choices days => label.
 * @var int|string $saved Saved choice ('' = site default, 0 = none).
 * @var int     $default Site default days.
 * @var string  $hidden  Hidden form fields.
 */

defined( 'ABSPATH' ) || exit;
?>
<?php if ( $choice ) : ?>
	<h2 class="mg-account-title"><?php esc_html_e( 'Reminders', 'memberglut' ); ?></h2>
	<form method="post" class="mg-form">
		<?php echo $hidden; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped. ?>
		<p>
			<label for="mg-reminder-days"><?php esc_html_e( 'Send me expiry and renewal reminders', 'memberglut' ); ?></label>
			<select id="mg-reminder-days" name="reminder_days">
				<option value="" <?php selected( $saved, '' ); ?>>
					<?php
					/* translators: %d: days */
					echo esc_html( sprintf( _n( 'Default (%d day before)', 'Default (%d days before)', $default, 'memberglut' ), $default ) );
					?>
				</option>
				<?php foreach ( $choices as $memberglut_days => $memberglut_label ) : ?>
					<option value="<?php echo esc_attr( $memberglut_days ); ?>" <?php selected( $saved, (int) $memberglut_days ); ?>><?php echo esc_html( $memberglut_label ); ?></option>
				<?php endforeach; ?>
				<option value="off" <?php selected( $saved, 0 ); ?>><?php esc_html_e( 'Do not send reminders', 'memberglut' ); ?></option>
			</select>
		</p>
		<button type="submit" class="mg-button"><?php esc_html_e( 'Save', 'memberglut' ); ?></button>
	</form>
<?php endif; ?>
<h2 class="mg-account-title"><?php esc_html_e( 'Emails sent to you', 'memberglut' ); ?></h2>
<?php if ( ! $rows ) : ?>
	<p><?php esc_html_e( 'No emails have been sent to you yet.', 'memberglut' ); ?></p>
<?php else : ?>
	<table class="mg-table">
		<thead>
			<tr>
				<th><?php esc_html_e( 'Date', 'memberglut' ); ?></th>
				<th><?php esc_html_e( 'Email', 'memberglut' ); ?></th>
				<th><?php esc_html_e( 'Subject', 'memberglut' ); ?></th>
				<th><?php esc_html_e( 'Status', 'memberglut' ); ?></th>
			</tr>
		</thead>
		<tbody>
			<?php foreach ( $rows as $memberglut_r ) : ?>
				<tr>
					<td><?php echo esc_html( memberglut_format_date( $memberglut_r['date'], get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) ) ); ?></td>
					<td><?php echo esc_html( $memberglut_r['name'] ); ?></td>
					<td><?php echo esc_html( $memberglut_r['subject'] ); ?><div class="mg-muted"><?php echo esc_html( $memberglut_r['to'] ); ?></div></td>
					<td><span class="mg-badge <?php echo $memberglut_r['sent'] ? 'mg-badge-active' : ''; ?>"><?php echo $memberglut_r['sent'] ? esc_html__( 'Sent', 'memberglut' ) : esc_html__( 'Failed', 'memberglut' ); ?></span></td>
				</tr>
			<?php endforeach; ?>
		</tbody>
	</table>
<?php endif; ?>
