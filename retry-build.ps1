param(
    [string]$task = "app:assembleDebug"
)

$env:GRADLE_USER_HOME = "P:\app\.gradle"
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio1\jbr"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
$env:NODE_ENV = "production"
$env:KOTLIN_DAEMON_JVM_OPTIONS = "-Xmx1024m"

# JAVA_TOOL_OPTIONS is intentionally NOT set here because it breaks Prefab/CMake
# dependency resolution in expo-modules-core (CXX1210 / "No compatible library found").
# $env:JAVA_TOOL_OPTIONS = "-Djdk.disableLastUsageTracking=true -Dcom.oracle.usagetracker.disable=true"
# $env:USAGETRACKER_DISABLE = "true"

# Disable Kotlin compile daemon to avoid sandbox write restrictions
$env:KOTLIN_COMPILER_EXECUTION_STRATEGY = "in-process"

# Map a short drive letter to the React Native project root to avoid Windows MAX_PATH issues
$shortRoot = "Q:"
if (-not (Test-Path "$shortRoot\")) {
    subst Q: "P:\povhands-app"
    Write-Host "Mapped $shortRoot => P:\povhands-app" -ForegroundColor Yellow
}

# Clean stale Kotlin daemon lock files to avoid AccessDeniedException
$kotlinDaemonDir = "$env:LOCALAPPDATA\kotlin\daemon"
if (Test-Path $kotlinDaemonDir) {
    Write-Host "Cleaning Kotlin daemon dir: $kotlinDaemonDir" -ForegroundColor Yellow
    Remove-Item "$kotlinDaemonDir\*" -Recurse -Force -ErrorAction SilentlyContinue
}

# Clean native build intermediates that may contain cached absolute long paths
$nativeBuildDirs = @(
    "Q:\node_modules\expo-av\android\build\intermediates\cxx",
    "Q:\node_modules\expo-modules-core\android\build\intermediates\cxx",
    "Q:\node_modules\react-native-reanimated\android\build\intermediates\cxx",
    "Q:\android\app\build\intermediates\cxx",
    "Q:\node_modules\.pnpm\expo-modules-core@1.12.26\node_modules\expo-modules-core\android\.cxx",
    "Q:\node_modules\.pnpm\expo-modules-core@1.12.26\node_modules\expo-modules-core\android\build\intermediates\cxx",
    "Q:\node_modules\.pnpm\react-native-reanimated@3.10.3_react-native@0.74.0_react@18.2.0\node_modules\react-native-reanimated\android\.cxx",
    "Q:\node_modules\.pnpm\react-native-reanimated@3.10.3_react-native@0.74.0_react@18.2.0\node_modules\react-native-reanimated\android\build\intermediates\cxx"
)
foreach ($dir in $nativeBuildDirs) {
    if (Test-Path $dir) {
        Write-Host "Cleaning native build dir: $dir" -ForegroundColor Yellow
        Remove-Item $dir -Recurse -Force -ErrorAction SilentlyContinue
    }
}

$maxRetries = 30
$log = "P:\build-retry.log"
for ($i = 1; $i -le $maxRetries; $i++) {
    Write-Host "=== Build attempt $i ===" -ForegroundColor Cyan
    Remove-Item $log -ErrorAction SilentlyContinue
    & "Q:\android\gradlew.bat" --no-daemon --console=plain "-p" "Q:\android" "-Dorg.gradle.java.home=$env:JAVA_HOME" $task > $log 2>&1
    $exitCode = $LASTEXITCODE
    $output = Get-Content $log -Raw -ErrorAction SilentlyContinue
    Write-Host $output
    if ($exitCode -eq 0) {
        Write-Host "BUILD SUCCEEDED on attempt $i" -ForegroundColor Green
        exit 0
    }
    if ($output -match 'Could not move temporary workspace \(([^)]+)\) to immutable location \(([^)]+)\)') {
        $tempPath = $Matches[1].Trim()
        $immutablePath = $Matches[2].Trim()
        Write-Host "Transform move failed. Deleting stale workspace:" -ForegroundColor Yellow
        Write-Host "  temp: $tempPath"
        Write-Host "  immutable: $immutablePath"
        if (Test-Path $immutablePath) { Remove-Item $immutablePath -Recurse -Force }
        if (Test-Path $tempPath) { Remove-Item $tempPath -Recurse -Force }
        continue
    }
    Write-Host "Build failed with a non-move error. Stopping retries." -ForegroundColor Red
    exit $exitCode
}
Write-Host "Exceeded maximum retries ($maxRetries)." -ForegroundColor Red
exit 1
