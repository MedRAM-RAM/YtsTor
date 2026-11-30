# YTSTOR Rust core

Rust crate for manifest URL validation and add-on protocol operations. `lib.rs` exports JNI methods; Android build currently links a C++ bridge stub, so this crate is a source scaffold and is **not yet wired into Gradle/NDK**. To ship Rust in APK, install Rust + Android targets + cargo-ndk on the build machine, produce per-ABI `libytstor_core.so`, and replace the JNI stub with a bridge linked to this library. Do not represent the current C++ stub as Rust execution.
