package com.pgfinder.app.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class WidgetStorageModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "WidgetStorageModule"

    @ReactMethod
    fun updateWidgetData(quoteText: String, quoteAuthor: String, latestPg: String, promise: Promise) {
        try {
            val prefs = reactContext.getSharedPreferences(
                QuoteWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE
            )
            prefs.edit()
                .putString(QuoteWidgetProvider.KEY_QUOTE_TEXT, quoteText)
                .putString(QuoteWidgetProvider.KEY_QUOTE_AUTHOR, quoteAuthor)
                .putString(QuoteWidgetProvider.KEY_LATEST_PG, latestPg)
                .apply()

            val manager = AppWidgetManager.getInstance(reactContext)
            val ids = manager.getAppWidgetIds(
                ComponentName(reactContext, QuoteWidgetProvider::class.java)
            )
            val intent = Intent(reactContext, QuoteWidgetProvider::class.java).apply {
                action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
            }
            reactContext.sendBroadcast(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("WIDGET_ERROR", e.message, e)
        }
    }
}
