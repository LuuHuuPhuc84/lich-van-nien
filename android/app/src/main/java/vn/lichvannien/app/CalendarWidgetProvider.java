package vn.lichvannien.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.widget.RemoteViews;

import java.util.Calendar;

/**
 * Native Android Home Screen Widget displaying today's Solar date, Lunar date,
 * Can Chi day, and Hoàng Đạo status offline.
 */
public class CalendarWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, CalendarWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, manager, id);
        }
    }

    private static void updateWidget(Context context, AppWidgetManager manager, int widgetId) {
        Calendar cal = Calendar.getInstance();
        int dd = cal.get(Calendar.DAY_OF_MONTH);
        int mm = cal.get(Calendar.MONTH) + 1;
        int yy = cal.get(Calendar.YEAR);

        LunarHelper.WidgetDayData data = LunarHelper.getForSolar(dd, mm, yy);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_calendar);
        views.setTextViewText(R.id.widget_month_year, "THÁNG " + data.solarMonth + " / " + data.solarYear);
        views.setTextViewText(R.id.widget_weekday, data.weekdayLabel);
        views.setTextViewText(R.id.widget_solar_day, String.valueOf(data.solarDay));
        views.setTextColor(
                R.id.widget_solar_day,
                data.weekday == 0 ? Color.parseColor("#9B1C1C") : Color.parseColor("#1E293B")
        );

        String leap = data.lunarLeap == 1 ? " (N)" : "";
        views.setTextViewText(R.id.widget_lunar_date, data.lunarDay + "/" + data.lunarMonth + leap + " ÂL");
        views.setTextViewText(
                R.id.widget_canchi_status,
                data.dayCanChi + " • " + (data.isHoangDao ? "Hoàng đạo" : "Hắc đạo")
        );

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pi);

        manager.updateAppWidget(widgetId, views);
    }
}
