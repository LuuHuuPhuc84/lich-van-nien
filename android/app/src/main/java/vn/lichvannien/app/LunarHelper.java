package vn.lichvannien.app;

/**
 * Pure Java Vietnamese Lunar Calendar helper for the native Android Home Screen Widget.
 * Port of Dr. Ho Ngoc Duc's astronomical algorithm (UTC+7).
 */
public final class LunarHelper {
    private static final double PI = Math.PI;
    private static final double TZ = 7.0;

    private static final String[] CAN = {
            "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"
    };
    private static final String[] CHI = {
            "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"
    };
    private static final String[] WEEKDAYS = {
            "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"
    };
    private static final boolean[] STAR_GOOD = {
            true, true, false, false, true, true, false, true, false, false, true, false
    };
    private static final int[] DAY_STAR_START = {
            0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10
    };

    private LunarHelper() {}

    public static class WidgetDayData {
        public final int solarDay;
        public final int solarMonth;
        public final int solarYear;
        public final int weekday;
        public final String weekdayLabel;
        public final int lunarDay;
        public final int lunarMonth;
        public final int lunarLeap;
        public final String dayCanChi;
        public final boolean isHoangDao;

        WidgetDayData(int sd, int sm, int sy, int wd, int ld, int lm, int leap, String cc, boolean hd) {
            this.solarDay = sd;
            this.solarMonth = sm;
            this.solarYear = sy;
            this.weekday = wd;
            this.weekdayLabel = WEEKDAYS[wd];
            this.lunarDay = ld;
            this.lunarMonth = lm;
            this.lunarLeap = leap;
            this.dayCanChi = cc;
            this.isHoangDao = hd;
        }
    }

    private static int INT(double d) {
        return (int) Math.floor(d);
    }

    private static int mod(int n, int m) {
        return ((n % m) + m) % m;
    }

    public static int jdFromDate(int dd, int mm, int yy) {
        int a = INT((14 - mm) / 12.0);
        int y = yy + 4800 - a;
        int m = mm + 12 * a - 3;
        int jd = dd + INT((153 * m + 2) / 5.0) + 365 * y + INT(y / 4.0) - INT(y / 100.0) + INT(y / 400.0) - 32045;
        if (jd < 2299161) {
            jd = dd + INT((153 * m + 2) / 5.0) + 365 * y + INT(y / 4.0) - 32083;
        }
        return jd;
    }

    private static double newMoon(int k) {
        double T = k / 1236.85;
        double T2 = T * T;
        double T3 = T2 * T;
        double dr = PI / 180.0;
        double Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        double M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        double Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        double F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        double C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        double deltat = T < -11
                ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
                : -0.000278 + 0.000265 * T + 0.000262 * T2;
        return Jd1 + C1 - deltat;
    }

    private static int getNewMoonDay(int k) {
        return INT(newMoon(k) + 0.5 + TZ / 24.0);
    }

    private static int getSunLongitude(int dayNumber) {
        double T = (dayNumber - 0.5 - TZ / 24.0 - 2451545.0) / 36525.0;
        double T2 = T * T;
        double dr = PI / 180.0;
        double M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        double L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        double DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
        double L = (L0 + DL) * dr;
        L = L - PI * 2.0 * INT(L / (PI * 2.0));
        return INT(L / PI * 6.0);
    }

    private static int getLunarMonth11(int yy) {
        int off = jdFromDate(31, 12, yy) - 2415021;
        int k = INT(off / 29.530588853);
        int nm = getNewMoonDay(k);
        if (getSunLongitude(nm) >= 9) {
            nm = getNewMoonDay(k - 1);
        }
        return nm;
    }

    private static int getLeapMonthOffset(int a11) {
        int k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
        int last;
        int i = 1;
        int arc = getSunLongitude(getNewMoonDay(k + i));
        do {
            last = arc;
            i++;
            arc = getSunLongitude(getNewMoonDay(k + i));
        } while (arc != last && i < 14);
        return i - 1;
    }

    public static WidgetDayData getForSolar(int dd, int mm, int yy) {
        int dayNumber = jdFromDate(dd, mm, yy);
        int k = INT((dayNumber - 2415021.076998695) / 29.530588853);
        int monthStart = getNewMoonDay(k + 1);
        if (monthStart > dayNumber) {
            monthStart = getNewMoonDay(k);
        }
        int a11 = getLunarMonth11(yy);
        int b11 = a11;
        if (a11 >= monthStart) {
            a11 = getLunarMonth11(yy - 1);
        } else {
            b11 = getLunarMonth11(yy + 1);
        }
        int lunarDay = dayNumber - monthStart + 1;
        int diff = INT((monthStart - a11) / 29.0);
        int lunarLeap = 0;
        int lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
            int leapMonthDiff = getLeapMonthOffset(a11);
            if (diff >= leapMonthDiff) {
                lunarMonth = diff + 10;
                if (diff == leapMonthDiff) {
                    lunarLeap = 1;
                }
            }
        }
        if (lunarMonth > 12) {
            lunarMonth -= 12;
        }
        int wd = mod(dayNumber + 1, 7);
        int dayCan = mod(dayNumber + 9, 10);
        int dayChi = mod(dayNumber + 1, 12);
        String dayCC = CAN[dayCan] + " " + CHI[dayChi];

        int starStart = DAY_STAR_START[mod(lunarMonth - 1, 12)];
        boolean isHD = STAR_GOOD[mod(dayChi - starStart, 12)];

        return new WidgetDayData(dd, mm, yy, wd, lunarDay, lunarMonth, lunarLeap, dayCC, isHD);
    }
}
