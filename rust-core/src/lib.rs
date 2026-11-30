use jni::objects::{JClass, JString};
use jni::sys::jstring;
use jni::JNIEnv;
use serde::{Deserialize, Serialize};
use url::Url;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AddonManifest {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub version: String,
    #[serde(default)]
    pub description: String,
}

/// Validate a manifest URL before the Android networking layer fetches it.
pub fn validate_manifest_url(raw: &str) -> Result<String, &'static str> {
    let parsed = Url::parse(raw.trim()).map_err(|_| "invalid URL")?;
    if !matches!(parsed.scheme(), "https" | "http") {
        return Err("only HTTP(S) URLs are supported");
    }
    if parsed.host_str().is_none() {
        return Err("URL host is required");
    }
    Ok(parsed.to_string())
}

#[no_mangle]
pub extern "system" fn Java_com_ytstor_app_MainActivity_nativeCoreStatus(
    mut env: JNIEnv,
    _class: JClass,
) -> jstring {
    let status = env.new_string("YTSTOR Rust core ready").expect("JNI string allocation");
    status.into_raw()
}

#[no_mangle]
pub extern "system" fn Java_com_ytstor_app_MainActivity_nativeValidateManifestUrl(
    mut env: JNIEnv,
    _class: JClass,
    input: JString,
) -> jstring {
    let result = env.get_string(&input)
        .map(|s| s.to_string_lossy().into_owned())
        .map_err(|_| "invalid input")
        .and_then(|s| validate_manifest_url(&s).map_err(|e| e));
    let output = match result { Ok(url) => format!("OK:{url}"), Err(reason) => format!("ERR:{reason}") };
    env.new_string(output).expect("JNI string allocation").into_raw()
}
