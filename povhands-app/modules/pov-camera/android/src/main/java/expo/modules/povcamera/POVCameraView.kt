package expo.modules.povcamera

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.camera.video.FileOutputOptions
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class POVCameraView(context: Context) : FrameLayout(context) {

    private val previewView = PreviewView(context)
    private val overlayView = DetectionOverlayView(context)
    private var cameraProvider: ProcessCameraProvider? = null
    private var camera: Camera? = null
    private var videoCapture: VideoCapture<Recorder>? = null
    private var activeRecording: Recording? = null
    private var isRecordingActive = false
    private var pendingThumbnailPath: String? = null
    private var lensFacing = CameraSelector.LENS_FACING_FRONT
    private var enableHandDetection = true
    private var handDetector: HandDetector? = null
    private val cameraExecutor = Executors.newSingleThreadExecutor()

    init {
        layoutParams = LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )

        previewView.layoutParams = LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        previewView.implementationMode = PreviewView.ImplementationMode.COMPATIBLE
        addView(previewView)

        overlayView.layoutParams = LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        overlayView.setWillNotDraw(false)
        addView(overlayView)

        addOnAttachStateChangeListener(object : OnAttachStateChangeListener {
            override fun onViewAttachedToWindow(v: View) {
                if (cameraProvider == null) {
                    post { startCamera() }
                }
            }
            override fun onViewDetachedFromWindow(v: View) {
                releaseResources()
            }
        })
    }

    fun setFacing(facing: String) {
        val newLens = if (facing == "front") CameraSelector.LENS_FACING_FRONT
                      else CameraSelector.LENS_FACING_BACK
        if (newLens == lensFacing && cameraProvider != null) return
        lensFacing = newLens
        if (cameraProvider == null) {
            startCamera()
        } else {
            restartCamera()
        }
    }

    fun setHandDetectionEnabled(enabled: Boolean) {
        enableHandDetection = enabled
        if (!enabled) {
            handDetector?.stop()
            overlayView.clear()
        } else if (cameraProvider != null) {
            restartCamera()
        }
    }

    fun startCamera() {
        val activity = (context as? ReactContext)?.currentActivity ?: return
        val lifecycleOwner = activity as? LifecycleOwner ?: return

        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener({
            try {
                cameraProvider = cameraProviderFuture.get()
                bindCamera(lifecycleOwner)
            } catch (e: Exception) {
                Log.e(TAG, "Camera provider get failed", e)
                emitError("Camera init failed: ${e.message}")
            }
        }, ContextCompat.getMainExecutor(context))
    }

    private fun bindCamera(lifecycleOwner: LifecycleOwner) {
        val provider = cameraProvider ?: return
        provider.unbindAll()

        val preview = Preview.Builder()
            .build()
            .also { it.setSurfaceProvider(previewView.surfaceProvider) }

        val cameraSelector = CameraSelector.Builder()
            .requireLensFacing(lensFacing)
            .build()

        val imageAnalysis: ImageAnalysis
        if (enableHandDetection) {
            handDetector = HandDetector(context).apply {
                onHandsDetected = { count, bothHands, landmarks, brightness ->
                    emitHandDetectionEvent(count, bothHands, landmarks, brightness)
                    if (landmarks != null && landmarks.isNotEmpty()) {
                        overlayView.setHandLandmarks(landmarks)
                    } else {
                        overlayView.setHandLandmarks(null)
                    }
                }
                onError = { error -> emitError(error) }
                start()
            }
            imageAnalysis = handDetector!!.createImageAnalysis()
        } else {
            imageAnalysis = ImageAnalysis.Builder()
                .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                .build()
                .also { it.setAnalyzer(cameraExecutor) { proxy -> proxy.close() } }
        }

        val recorder = Recorder.Builder()
            .setQualitySelector(
                QualitySelector.fromOrderedList(
                    listOf(Quality.FHD, Quality.HD, Quality.SD),
                    FallbackStrategy.lowerQualityOrHigherThan(Quality.SD)
                )
            )
            .build()
        videoCapture = VideoCapture.withOutput(recorder)

        try {
            camera = provider.bindToLifecycle(
                lifecycleOwner,
                cameraSelector,
                preview,
                imageAnalysis,
                videoCapture
            )
        } catch (e: Exception) {
            Log.e(TAG, "Camera bind failed", e)
            emitError("Camera bind failed: ${e.message}")
        }
    }

    private fun restartCamera() {
        val activity = (context as? ReactContext)?.currentActivity ?: return
        val lifecycleOwner = activity as? LifecycleOwner ?: return
        handDetector?.release()
        handDetector = null
        bindCamera(lifecycleOwner)
    }

    fun startRecording() {
        if (isRecordingActive || videoCapture == null) {
            emitRecordingEvent("error", "Recording already active or camera not ready", null)
            return
        }

        pendingThumbnailPath = null

        val outputDir = File(context.cacheDir, "recordings")
        outputDir.mkdirs()
        val timestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val outputFile = File(outputDir, "video_$timestamp.mp4")

        val outputOptions = FileOutputOptions.Builder(outputFile).build()

        activeRecording = videoCapture!!.output
            .prepareRecording(context, outputOptions)
            .withAudioEnabled()
            .start(ContextCompat.getMainExecutor(context)) { event ->
                when (event) {
                    is VideoRecordEvent.Start -> {
                        isRecordingActive = true
                        pendingThumbnailPath = captureThumbnail(timestamp)
                        emitRecordingEvent("start", outputFile.absolutePath, pendingThumbnailPath)
                    }
                    is VideoRecordEvent.Finalize -> {
                        isRecordingActive = false
                        if (event.hasError()) {
                            val errorMsg = event.cause?.message ?: "Recording error"
                            emitRecordingEvent("error", errorMsg, null)
                        } else {
                            emitRecordingEvent("complete", outputFile.absolutePath, pendingThumbnailPath)
                        }
                        pendingThumbnailPath = null
                        activeRecording = null
                    }
                }
            }
    }

    fun stopRecording() {
        activeRecording?.stop()
        if (isRecordingActive) {
            activeRecording?.stop()
            isRecordingActive = false
            activeRecording = null
        }
        emitRecordingEvent("stopped", "", null)
    }

    fun switchCamera() {
        lensFacing = if (lensFacing == CameraSelector.LENS_FACING_FRONT)
            CameraSelector.LENS_FACING_BACK
        else
            CameraSelector.LENS_FACING_FRONT
        restartCamera()
    }

    fun releaseResources() {
        handDetector?.release()
        handDetector = null
        cameraProvider?.unbindAll()
        cameraExecutor.shutdown()
    }

    private fun emitHandDetectionEvent(
        handCount: Int,
        isBothHands: Boolean,
        landmarks: List<List<NormalizedLandmark>>?,
        brightness: Float
    ) {
        val reactContext = context as? ReactContext ?: return
        val event = Arguments.createMap().apply {
            putInt("handCount", handCount)
            putBoolean("isBothHands", isBothHands)
            putDouble("brightness", brightness.toDouble())
            if (landmarks != null) {
                putArray("landmarks", serializeLandmarks(landmarks))
            }
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onHandsDetected", event)
    }

    private fun emitRecordingEvent(type: String, path: String, thumbnailPath: String?) {
        val reactContext = context as? ReactContext ?: return
        val event = Arguments.createMap().apply {
            putString("type", type)
            putString("path", path)
            if (thumbnailPath != null) {
                putString("thumbnailPath", thumbnailPath)
            }
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onRecordingEvent", event)
    }

    private fun captureThumbnail(timestamp: String): String? {
        return try {
            val bitmap = previewView.bitmap ?: return null
            val scaled = scaleBitmap(bitmap, 480)
            val thumbDir = File(context.cacheDir, "thumbnails")
            thumbDir.mkdirs()
            val thumbFile = File(thumbDir, "thumb_$timestamp.jpg")
            FileOutputStream(thumbFile).use { out ->
                scaled.compress(Bitmap.CompressFormat.JPEG, 85, out)
            }
            if (scaled != bitmap) {
                scaled.recycle()
            }
            thumbFile.absolutePath
        } catch (e: Exception) {
            Log.e(TAG, "Capture thumbnail failed", e)
            null
        }
    }

    private fun scaleBitmap(source: Bitmap, maxWidth: Int): Bitmap {
        if (source.width <= maxWidth) return source
        val ratio = maxWidth.toFloat() / source.width
        val newHeight = (source.height * ratio).toInt()
        return Bitmap.createScaledBitmap(source, maxWidth, newHeight, true)
    }

    private fun emitError(error: String) {
        val reactContext = context as? ReactContext ?: return
        val event = Arguments.createMap().apply {
            putString("message", error)
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onCameraError", event)
    }

    private fun serializeLandmarks(handLandmarks: List<List<NormalizedLandmark>>): WritableArray {
        val array = Arguments.createArray()
        for (hand in handLandmarks) {
            val handArray = Arguments.createArray()
            for (lm in hand) {
                val lmMap = Arguments.createMap().apply {
                    putDouble("x", lm.x().toDouble())
                    putDouble("y", lm.y().toDouble())
                    putDouble("z", lm.z().toDouble())
                }
                handArray.pushMap(lmMap)
            }
            array.pushArray(handArray)
        }
        return array
    }

    companion object {
        private const val TAG = "POVCameraView"
    }
}
