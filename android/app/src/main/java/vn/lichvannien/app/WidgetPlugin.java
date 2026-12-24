package vn.lichvannien.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Capacitor plugin allowing the web UI to check widget support,
 * pin the home screen widget directly (Android 8+), and trigger refreshes.
 */
@CapacitorPlugin(name = "CalendarWidget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void isSupported(PluginCall call) {
        boolean supported = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
            supported = manager != null && manager.isRequestPinAppWidgetSupported();
        }
        JSObject ret = new JSObject();
        ret.put("supported", supported);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        Context context = getContext();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            JSObject ret = new JSObject();
            ret.put("requested", false);
            ret.put("reason", "Thiết bị cần Android 8.0 trở lên để ghim tự động.");
            call.resolve(ret);
            return;
        }
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null || !manager.isRequestPinAppWidgetSupported()) {
            JSObject ret = new JSObject();
            ret.put("requested", false);
            ret.put("reason", "Launcher hiện tại không hỗ trợ ghim tự động. Hãy nhấn giữ màn hình chính → Widget.");
            call.resolve(ret);
            return;
        }
        ComponentName provider = new ComponentName(context, CalendarWidgetProvider.class);
        boolean ok = manager.requestPinAppWidget(provider, null, null);
        JSObject ret = new JSObject();
        ret.put("requested", ok);
        call.resolve(ret);
    }

    @PluginMethod
    public void refreshWidgets(PluginCall call) {
        CalendarWidgetProvider.refreshAll(getContext());
        JSObject ret = new JSObject();
        ret.put("refreshed", true);
        call.resolve(ret);
    }
}
