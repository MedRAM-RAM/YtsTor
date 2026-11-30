package com.ytstor.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {
    private external fun nativeCoreStatus(): String
    companion object { init { System.loadLibrary("ytstor_jni") } }
    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); nativeCoreStatus(); setContent { YtstorApp() } }
}

private val Ink = Color(0xFF101014)
private val Panel = Color(0xFF1A1A21)
private val Accent = Color(0xFFA98CFA)
private val Soft = Color(0xFFAAA8B4)

@Composable private fun YtstorApp() {
    var tab by remember { mutableStateOf("أفلام") }
    var settings by remember { mutableStateOf(false) }
    var query by remember { mutableStateOf("") }
    MaterialTheme(colorScheme = darkColorScheme(primary = Accent, background = Ink, surface = Panel, onBackground = Color.White, onSurface = Color.White)) {
        Scaffold(containerColor = Ink, bottomBar = {
            NavigationBar(containerColor = Color(0xFF17171C)) {
                listOf("أفلام" to Icons.Default.Movie, "مسلسلات" to Icons.Default.Tv, "بحث" to Icons.Default.Search, "الإعدادات" to Icons.Default.Settings).forEach { (label, icon) ->
                    NavigationBarItem(selected = if (label == "الإعدادات") settings else !settings && tab == label, onClick = { if (label == "الإعدادات") settings = true else { settings = false; tab = label } }, icon = { Icon(icon, null) }, label = { Text(label, fontSize = 10.sp) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = Accent, indicatorColor = Color(0xFF302840), selectedTextColor = Accent, unselectedTextColor = Soft))
                }
            }
        }) { padding ->
            Column(Modifier.fillMaxSize().background(In).padding(padding)) {
                Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Column { Text("YTSTOR", color = Accent, fontSize = 19.sp, fontWeight = FontWeight.ExtraBold); Text(if(settings) "الإعدادات" else "مكتبتك، بطريقتك", color = Soft, fontSize = 11.sp) }
                    IconButton(onClick = { settings = true }) { Icon(Icons.Default.Tune, "الإعدادات", tint = Soft) }
                }
                if (settings) SettingsScreen() else {
                    OutlinedTextField(value = query, onValueChange = { query = it }, modifier = Modifier.fillMaxWidth().padding(horizontal = 18.dp), placeholder = { Text("ابحث عن فيلم أو مسلسل…", color = Soft) }, leadingIcon = { Icon(Icons.Default.Search, null, tint = Soft) }, singleLine = true, shape = RoundedCornerShape(12.dp), colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Accent, unfocusedBorderColor = Color(0xFF35343D), focusedTextColor = Color.White, unfocusedTextColor = Color.White))
                    Row(Modifier.padding(start = 20.dp, top = 17.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) { listOf("الكل", "الأكثر رواجاً", "جديد").forEach { AssistChip(onClick = {}, label = { Text(it, fontSize = 10.sp) }, colors = AssistChipDefaults.assistChipColors(containerColor = Panel, labelColor = Soft)) } }
                    LazyColumn(contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                        item { Text(if(tab == "مسلسلات") "مسلسلات مقترحة" else "أفلام مقترحة", fontSize = 20.sp, fontWeight = FontWeight.Bold) }
                        item { FeaturedCard(onClick = { settings = true }) }
                        item { Text("اكتشف من إضافاتك", fontSize = 16.sp, fontWeight = FontWeight.SemiBold); Text("أضف إضافات Stremio من الإعدادات لعرض مكتباتها هنا.", color = Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 5.dp)) }
                        item { AddonEmpty(onClick = { settings = true }) }
                        item { Text("تابع المشاهدة", fontSize = 16.sp, fontWeight = FontWeight.SemiBold) }
                        item { Text("لا توجد عناصر بعد — ستظهر هنا بعد اختيار محتوى من إضافاتك.", color = Soft, fontSize = 12.sp) }
                    }
                }
            }
        }
    }
}

@Composable private fun FeaturedCard(onClick: () -> Unit) {
    Card(onClick = onClick, modifier = Modifier.fillMaxWidth().height(190.dp), shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = Color(0xFF292238))) {
        Box(Modifier.fillMaxSize().padding(20.dp)) {
            Column(Modifier.align(Alignment.BottomStart)) { Text("YTSTOR ORIGINAL", color = Accent, fontSize = 9.sp, fontWeight = FontWeight.Bold); Text("رحلتك تبدأ هنا", fontSize = 23.sp, fontWeight = FontWeight.Bold); Text("أضف إضافاتك لاكتشاف مكتبة المشاهدة", color = Soft, fontSize = 11.sp) }
            Icon(Icons.Default.PlayCircle, null, modifier = Modifier.align(Alignment.CenterEnd).size(64.dp), tint = Accent)
        }
    }
}

@Composable private fun AddonEmpty(onClick: () -> Unit) {
    Card(onClick = onClick, modifier = Modifier.fillMaxWidth().padding(vertical = 10.dp), shape = RoundedCornerShape(14.dp), colors = CardDefaults.cardColors(containerColor = Panel)) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Default.Extension, null, tint = Accent, modifier = Modifier.size(30.dp)); Spacer(Modifier.width(12.dp)); Column(Modifier.weight(1f)) { Text("إضافات Stremio", fontWeight = FontWeight.SemiBold); Text("أضف manifest من صفحة الإعدادات", color = Soft, fontSize = 11.sp) }; Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
    }
}

@Composable private fun SettingsScreen() {
    var selected by remember { mutableStateOf("عام") }
    var theme by remember { mutableStateOf("داكن") }
    var subtitles by remember { mutableStateOf(true) }
    var autoplay by remember { mutableStateOf(false) }
    var addonUrl by remember { mutableStateOf("") }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(horizontal = 18.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Text("إدارة تجربة المشاهدة", color = Soft, fontSize = 12.sp) }
        item { SettingGroup("الإضافات", Icons.Default.Extension) {
            Text("أضف إضافة Stremio", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
            Text("الصق رابط manifest.json صالحاً. سيُحفظ محلياً على جهازك.", color = Soft, fontSize = 11.sp, modifier = Modifier.padding(top = 4.dp))
            OutlinedTextField(addonUrl, { addonUrl = it }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp), placeholder = { Text("https://…/manifest.json") }, singleLine = true, colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Accent, unfocusedBorderColor = Color(0xFF3A3942)))
            Button(onClick = { /* Rust add-on service is wired in the core module scaffold. */ }, modifier = Modifier.padding(top = 8.dp), colors = ButtonDefaults.buttonColors(containerColor = Accent)) { Text("تحقق وأضف") }
            HorizontalDivider(Modifier.padding(vertical = 10.dp), color = Color(0xFF36353D))
            SettingRow("إدارة إضافاتي", "تفعيل وتعطيل وإزالة الإضافات") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
        } }
        item { SettingGroup("الترجمة", Icons.Default.Subtitles) {
            SettingRow("الترجمة التلقائية", "عرض الترجمات عند توفرها") { Switch(subtitles, { subtitles = it }) }
            SettingRow("اللغة المفضلة", "العربية") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
            SettingRow("حجم الترجمة", "متوسط") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
        } }
        item { SettingGroup("التشغيل", Icons.Default.PlayCircle) {
            SettingRow("التشغيل التلقائي", "تشغيل المصدر المختار مباشرة") { Switch(autoplay, { autoplay = it }) }
            SettingRow("اختيار المشغل", "المشغل المدمج") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
            SettingRow("الجودة الافتراضية", "تلقائي") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
        } }
        item { SettingGroup("المظهر", Icons.Default.Palette) {
            SettingRow("السمة", theme) { Row { listOf("داكن", "فاتح").forEach { FilterChip(selected = theme == it, onClick = { theme = it }, label = { Text(it, fontSize = 10.sp) }) } } }
            SettingRow("لغة التطبيق", "العربية") { Icon(Icons.Default.ChevronLeft, null, tint = Soft) }
        } }
        item { SettingGroup("حول التطبيق", Icons.Default.Info) { SettingRow("YTSTOR", "الإصدار 1.0.0") { } } }
    }
}

@Composable private fun SettingGroup(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector, content: @Composable ColumnScope.() -> Unit) {
    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp), colors = CardDefaults.cardColors(containerColor = Panel)) {
        Column(Modifier.padding(15.dp)) { Row(verticalAlignment = Alignment.CenterVertically) { Icon(icon, null, tint = Accent, modifier = Modifier.size(19.dp)); Spacer(Modifier.width(9.dp)); Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp) }; Spacer(Modifier.height(10.dp)); content() }
    }
}

@Composable private fun SettingRow(title: String, subtitle: String, control: @Composable () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
        Column(Modifier.weight(1f)) { Text(title, fontSize = 12.sp, fontWeight = FontWeight.Medium); Text(subtitle, color = Soft, fontSize = 10.sp, modifier = Modifier.padding(top = 2.dp)) }
        control()
    }
}
