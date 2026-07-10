package expo.modules.povcamera

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Matrix
import android.util.Log
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.framework.image.MPImage
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.core.Delegate
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarker
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarkerResult
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class HandDetector(private val context: Context) {

    var onHandsDetected: ((handCount: Int, isBothHands: Boolean, landmarks: List<List<NormalizedLandmark>>?, brightness: Float) -> Unit)? = null
    var onError: ((error: String) -> Unit)? = null

    private var handLandmarker: HandLandmarker? = null
    private val analysisExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private var isRunning = false

    @Volatile
    private var currentBrightness: Float = 0.5f

    private val maxNumHands = 2
    private val minHandDetectionConfidence = 0.5f
    private val minHandTrackingConfidence = 0.5f
    private val minHandPresenceConfidence = 0.5f

    private val confirmFrames = 3
    private var detectedCountHistory = mutableListOf<Int>()

    companion object {
        private const val TAG = "HandDetector"
        private const val MODEL_FILE = "hand_landmarker.task"
    }

    fun initialize(): Boolean {
        return try {
            Log.i(TAG, "Initializing MediaPipe HandLandmarker...")

            val baseOptionBuilder = BaseOptions.builder()
                .setDelegate(Delegate.CPU)
                .setModelAssetPath(MODEL_FILE)

            val options = HandLandmarker.HandLandmarkerOptions.builder()
                .setBaseOptions(baseOptionBuilder.build())
                .setRunningMode(RunningMode.LIVE_STREAM)
                .setNumHands(maxNumHands)
                .setMinHandDetectionConfidence(minHandDetectionConfidence)
                .setMinTrackingConfidence(minHandTrackingConfidence)
                .setMinHandPresenceConfidence(minHandPresenceConfidence)
                .setResultListener { result: HandLandmarkerResult, _: MPImage ->
                    handleDetectionResult(result)
                }
                .setErrorListener { error: RuntimeException ->
                    Log.e(TAG, "MediaPipe error: ${error.message}", error)
                    runOnUiThread { onError?.invoke("Detection error: ${error.message}") }
                }
                .build()

            handLandmarker = HandLandmarker.createFromOptions(context, options)

            Log.i(TAG, "MediaPipe HandLandmarker initialized successfully")
            true
        } catch (e: Exception) {
            Log.e(TAG, "HandLandmarker init failed: ${e.message}", e)
            onError?.invoke("Init failed: ${e.message}")
            false
        }
    }

    private fun runOnUiThread(action: () -> Unit) {
        android.os.Handler(android.os.Looper.getMainLooper()).post(action)
    }

    private fun handleDetectionResult(result: HandLandmarkerResult) {
        try {
            val landmarks = result.landmarks()
            val handCount = landmarks.size
            val isBothHands = handCount >= 2

            val confirmedCount = smoothDetection(handCount)
            val confirmedBothHands = confirmedCount >= 2

            if (detectedCountHistory.size >= confirmFrames) {
                runOnUiThread {
                    onHandsDetected?.invoke(confirmedCount, confirmedBothHands, landmarks, currentBrightness)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Result handling error", e)
        }
    }

    private fun smoothDetection(currentCount: Int): Int {
        detectedCountHistory.add(currentCount)
        while (detectedCountHistory.size > confirmFrames) {
            detectedCountHistory.removeAt(0)
        }
        if (detectedCountHistory.size < confirmFrames) {
            return currentCount
        }
        return detectedCountHistory.groupingBy { it }.eachCount()
            .maxByOrNull { it.value }?.key ?: currentCount
    }

    fun createImageAnalysis(): ImageAnalysis {
        return ImageAnalysis.Builder()
            .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
            .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_RGBA_8888)
            .build()
            .also { analysis ->
                analysis.setAnalyzer(analysisExecutor) { imageProxy ->
                    if (isRunning && handLandmarker != null) {
                        detectHands(imageProxy)
                    } else {
                        imageProxy.close()
                    }
                }
            }
    }

    fun processFrame(bitmap: Bitmap, frameTime: Long) {
        try {
            if (!isRunning || handLandmarker == null) return
            currentBrightness = calculateBrightness(bitmap)
            val mpImage = BitmapImageBuilder(bitmap).build()
            handLandmarker?.detectAsync(mpImage, frameTime)
        } catch (e: Exception) {
            Log.e(TAG, "Frame processing error: ${e.message}", e)
        }
    }

    private fun detectHands(imageProxy: ImageProxy) {
        try {
            val bitmapBuffer = Bitmap.createBitmap(
                imageProxy.width,
                imageProxy.height,
                Bitmap.Config.ARGB_8888
            )

            imageProxy.use { bitmapBuffer.copyPixelsFromBuffer(imageProxy.planes[0].buffer) }
            imageProxy.close()

            val matrix = Matrix().apply {
                postRotate(imageProxy.imageInfo.rotationDegrees.toFloat())
                postScale(-1f, 1f, imageProxy.width.toFloat() / 2, imageProxy.height.toFloat() / 2)
            }

            val rotatedBitmap = Bitmap.createBitmap(
                bitmapBuffer, 0, 0,
                bitmapBuffer.width, bitmapBuffer.height,
                matrix, true
            ).also { bitmapBuffer.recycle() }

            val mpImage = BitmapImageBuilder(rotatedBitmap).build()
            val frameTime = System.nanoTime() / 1_000_000

            currentBrightness = calculateBrightness(rotatedBitmap)

            handLandmarker?.detectAsync(mpImage, frameTime)
        } catch (e: Exception) {
            Log.e(TAG, "Detection frame error: ${e.message}", e)
        }
    }

    fun start() {
        if (handLandmarker == null) {
            val success = initialize()
            if (!success) {
                Log.e(TAG, "Cannot start: init failed")
                return
            }
        }
        isRunning = true
        detectedCountHistory.clear()
        Log.i(TAG, "Hand detection started (LIVE_STREAM)")
    }

    fun stop() {
        isRunning = false
        Log.i(TAG, "Hand detection stopped")
    }

    private fun calculateBrightness(bitmap: Bitmap): Float {
        return try {
            var sum = 0L
            var count = 0
            val step = 20
            for (x in 0 until bitmap.width step step) {
                for (y in 0 until bitmap.height step step) {
                    val pixel = bitmap.getPixel(x, y)
                    val r = ((pixel shr 16) and 0xFF)
                    val g = ((pixel shr 8) and 0xFF)
                    val b = (pixel and 0xFF)
                    sum += (0.299 * r + 0.587 * g + 0.114 * b).toLong()
                    count++
                }
            }
            if (count > 0) (sum.toFloat() / count / 255f) else 0.5f
        } catch (e: Exception) {
            0.5f
        }
    }

    fun release() {
        try {
            stop()
            handLandmarker?.close()
            handLandmarker = null
            detectedCountHistory.clear()
            analysisExecutor.shutdown()
            Log.i(TAG, "HandDetector resources released")
        } catch (e: Exception) {
            Log.e(TAG, "Release error: ${e.message}")
        }
    }

    fun isActive(): Boolean = isRunning
}
