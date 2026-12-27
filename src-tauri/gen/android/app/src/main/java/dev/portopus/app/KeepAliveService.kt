package dev.portopus.app

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat

/** Exists while something is open, so that the system does not end the connections with the app away. */
class KeepAliveService : Service() {
  private var awake: PowerManager.WakeLock? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val open = KeepArgs().apply {
      sessions = intent?.getIntExtra(SESSIONS, 0) ?: 0
      transfers = intent?.getIntExtra(TRANSFERS, 0) ?: 0
      logins = intent?.getIntExtra(LOGINS, 0) ?: 0
    }
    val type = if (Build.VERSION.SDK_INT >= 34) ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE else 0
    ServiceCompat.startForeground(this, ID, notification(open), type)
    if (open.transfers > 0) hold() else release()
    running = this
    return START_NOT_STICKY
  }

  private fun change(open: KeepArgs) {
    getSystemService(NotificationManager::class.java).notify(ID, notification(open))
    if (open.transfers > 0) hold() else release()
  }

  private fun notification(open: KeepArgs): Notification {
    val touch = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
    val text = listOfNotNull(
      open.sessions.takeIf { it > 0 }?.let { resources.getQuantityString(R.plurals.keep_sessions, it, it) },
      open.transfers.takeIf { it > 0 }?.let { resources.getQuantityString(R.plurals.keep_transfers, it, it) },
      if (open.logins > 0) getString(R.string.keep_login) else null,
    ).joinToString(" · ")
    return NotificationCompat.Builder(this, Notices.channel(this, Notices.KEEP))
      .setSmallIcon(R.drawable.ic_notification)
      .setContentTitle(getString(R.string.app_name))
      .setContentText(text)
      .setContentIntent(touch)
      .setOngoing(true)
      .setSilent(true)
      .build()
  }

  /** Only a transfer needs the processor with the screen off; a session waits for the network. */
  private fun hold() {
    if (awake?.isHeld == true) return
    awake = getSystemService(PowerManager::class.java)
      .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "portopus:transfers")
      .apply { acquire(HOURS_6) }
  }

  private fun release() {
    awake?.takeIf { it.isHeld }?.release()
    awake = null
  }

  override fun onDestroy() {
    running = null
    release()
    super.onDestroy()
  }

  companion object {
    private const val ID = 1
    private const val SESSIONS = "sessions"
    private const val TRANSFERS = "transfers"
    private const val LOGINS = "logins"
    private const val HOURS_6 = 6 * 60 * 60 * 1000L

    /** On the main thread, like the service itself. */
    private var running: KeepAliveService? = null

    fun update(context: Context, open: KeepArgs) {
      val any = open.sessions + open.transfers + open.logins > 0
      // The system refuses a start with the app away, even of a service that is already running.
      running?.takeIf { any }?.let { return it.change(open) }
      val intent = Intent(context, KeepAliveService::class.java)
        .putExtra(SESSIONS, open.sessions).putExtra(TRANSFERS, open.transfers).putExtra(LOGINS, open.logins)
      if (!any) context.stopService(intent)
      else try {
        ContextCompat.startForegroundService(context, intent)
      } catch (e: IllegalStateException) {
        Log.w("portopus", "the connections may end with the app away: $e")
      }
    }
  }
}
