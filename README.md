# YTSTOR — Android media-first app

تطبيق Android أصلي بواجهة Jetpack Compose عربية داكنة، تبدأ بواجهة الأفلام/المسلسلات والبحث، وتضع إدارة الإضافات وإعدادات الترجمة والتشغيل والمظهر داخل «الإعدادات». يعتمد التشغيل المدمج على AndroidX Media3.

## حالة المشروع الحالية — اقرأ قبل البناء

هذه ملفات مصدر أولية، وليست APK جاهزاً. شاشة المكتبة حالياً واجهة وتجربة استخدام أولية؛ لم يُنفّذ بعد جلب كتالوجات Stremio أو بيانات الإضافات أو تدفق اختيار المصدر/حفظ الإعدادات. حقول الإعدادات تجريبية ولا تُحفظ بعد. كذلك Rust crate (`rust-core`) مكتوب كمصدر أولي للتحقق من URL، لكنه **غير مربوط حالياً ببناء Android**؛ واجهة JNI الحالية stub بلغة C++، لذلك لا يصح وصف APK الناتج بأنه يشغّل Rust.

## البناء محلياً

تحتاج Android Studio أو JDK 17 وAndroid SDK/NDK وGradle 8.9. افتح المستودع كمشروع Gradle ثم نفّذ `assembleDebug`. الناتج المتوقع بعد نجاح البناء: `app/build/outputs/apk/debug/app-debug.apk`. يوفّر GitHub Actions ملف workflow تجريبياً لبناء APK debug ورفعه كـ artifact عند push إلى main/master أو تشغيله يدوياً. لم يتم تنفيذ البناء في هذه البيئة، لذلك لم يتم التحقق من نجاحه.

## ربط Rust لإصدار حقيقي

ثبّت Rust وAndroid targets المناسبة و`cargo-ndk` على بيئة البناء، وابنِ مكتبة `cdylib` لكل ABI، ثم اربط ملفات `.so` عبر Android Gradle Plugin/NDK، واستبدل C++ JNI stub بجسر يستدعي Rust فعلياً. راجع `rust-core/README.md`. يلزم أيضاً تطبيق عميل Stremio add-on كامل مع اختبارات الشبكة/JSON والتخزين قبل اعتبار التطبيق جاهزاً للإنتاج.

## الملفات

- `app/src/main/java/com/ytstor/app/MainActivity.kt`: الشاشات الأصلية وواجهة الإعدادات التجريبية.
- `app/src/main/cpp`: جسر JNI مؤقت غير مربوط بـ Rust.
- `rust-core`: مصدر Rust تجريبي غير مدمج في APK.
- `app/build.gradle.kts`: إعداد Android Compose وMedia3.
- `.github/workflows/android.yml`: محاولة بناء APK debug عبر CI.
