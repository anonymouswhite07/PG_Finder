package com.pgfinder.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.pgfinder.app.MainActivity
import com.pgfinder.app.R
import java.util.Calendar
import java.util.TimeZone

class QuoteWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        const val PREFS_NAME = "PGFinderWidgetPrefs"
        const val KEY_QUOTE_TEXT = "quote_text"
        const val KEY_QUOTE_AUTHOR = "quote_author"
        const val KEY_LATEST_PG = "latest_pg"

        private val FALLBACK_QUOTES = listOf(
            "Every great journey begins with a single step and a safe place to rest." to "PG Finder Daily",
            "Small daily improvements over time lead to stunning results." to "Robin Sharma",
            "Your environment shapes your focus; choose spaces that lift you up." to "PG Finder Daily",
            "Dream big, start small, but most of all, start today." to "Simon Sinek",
            "A new city is not a barrier; it is a fresh canvas for your ambitions." to "PG Finder Daily"
        )

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val cal = Calendar.getInstance(TimeZone.getTimeZone("Asia/Kolkata"))
            val dayOfYear = cal.get(Calendar.DAY_OF_YEAR)
            val fallback = FALLBACK_QUOTES[dayOfYear % FALLBACK_QUOTES.size]

            val quoteText = prefs.getString(KEY_QUOTE_TEXT, null) ?: fallback.first
            val quoteAuthor = prefs.getString(KEY_QUOTE_AUTHOR, null) ?: fallback.second
            val latestPg = prefs.getString(KEY_LATEST_PG, "") ?: ""

            val views = RemoteViews(context.packageName, R.layout.widget_quote)
            views.setTextViewText(R.id.widget_quote_text, "\"$quoteText\"")
            views.setTextViewText(R.id.widget_quote_author, "— $quoteAuthor")
            views.setTextViewText(
                R.id.widget_latest_pg,
                if (latestPg.isNotBlank()) "Latest PG: $latestPg" else "Tap to explore nearby PGs"
            )

            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
