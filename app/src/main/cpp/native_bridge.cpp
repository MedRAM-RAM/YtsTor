#include <jni.h>
#include <string>

extern "C" JNIEXPORT jstring JNICALL
Java_com_ytstor_app_MainActivity_nativeCoreStatus(JNIEnv* env, jobject /* thiz */) {
    return env->NewStringUTF("Rust core initializing");
}
