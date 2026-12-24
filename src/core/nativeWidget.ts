/**
 * Safe TypeScript bridge to the native Android CalendarWidget Capacitor plugin.
 * Falls back gracefully when running in a normal browser / PWA.
 */
import { Capacitor, registerPlugin } from '@capacitor/core';

interface CalendarWidgetPlugin {
  isSupported(): Promise<{ supported: boolean }>;
  requestPinWidget(): Promise<{ requested: boolean; reason?: string }>;
  refreshWidgets(): Promise<{ refreshed: boolean }>;
}

const NativeWidget = registerPlugin<CalendarWidgetPlugin>('CalendarWidget');

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function requestAddHomeWidget(): Promise<{ ok: boolean; message: string }> {
  if (!isNativeAndroid()) {
    return {
      ok: false,
      message:
        'Trên trình duyệt web chưa ghim được widget Android. Khi cài file lich-van-nien.apk lên điện thoại, nút này sẽ mở hộp thoại thêm Widget trực tiếp!'
    };
  }
  try {
    const res = await NativeWidget.requestPinWidget();
    if (res.requested) {
      return {
        ok: true,
        message: 'Đã mở hộp thoại thêm Widget Lịch Vạn Niên Việt ra màn hình chính!'
      };
    }
    return {
      ok: false,
      message:
        res.reason ?? 'Nhấn giữ màn hình chính → chọn Widget → Lịch Vạn Niên Việt để thêm.'
    };
  } catch {
    return {
      ok: false,
      message: 'Nhấn giữ màn hình chính → chọn Widget → Lịch Vạn Niên Việt để thêm.'
    };
  }
}

export async function refreshHomeWidgets(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await NativeWidget.refreshWidgets();
    return res.refreshed;
  } catch {
    return false;
  }
}
