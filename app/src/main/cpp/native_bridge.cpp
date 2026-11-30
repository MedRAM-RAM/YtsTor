#include <jni.h>
#include <string>

extern "C" JNIEXPORT jstring JNICALL
Java_com_ytstor_app_MainActivity_nativeCoreStatus(JNIEnv* env, jclass /* clazz */) {
    return env->NewStringUTF("YTSTOR Rust core ready");
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_ytstor_app_MainActivity_nativeValidateManifestUrl(JNIEnv* env, jclass /* clazz */, jstring input) {
    const char* raw = env->GetStringUTFChars(input, nullptr);
    std::string value(raw ? raw : "");
    if (raw) env->ReleaseStringUTFChars(input, raw);
    if (value.rfind("https://", 0) == 0 || value.rfind("http://", 0) == 0) {
        return env->NewStringUTF(("OK:" + value).c_str());
    }
    return env->NewStringUTF("ERR:only HTTP(S) URLs are supported");
}
